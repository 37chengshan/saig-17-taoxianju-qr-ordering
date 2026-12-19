import { z } from 'zod'

export const label = '后厨与点单同步'

export const MENU_CATALOG: Record<string, { title: string; price_yuan: number }> = {
  'TXJ-01': { title: '招牌鱼籽炸酱面', price_yuan: 18 },
  'TXJ-02': { title: '双倍鱼籽炸酱面', price_yuan: 24 },
  'TXJ-03': { title: '家常素炸酱面', price_yuan: 14 },
  'TXJ-04': { title: '牛肉热干拌面', price_yuan: 22 },
  'TXJ-05': { title: '老卤五香卤蛋', price_yuan: 3 },
  'TXJ-06': { title: '手切卤干子拼海带', price_yuan: 8 },
  'TXJ-07': { title: '桂花糊米酒', price_yuan: 6 },
  'TXJ-08': { title: '紫菜蛋花鲜汤', price_yuan: 5 },
}

export const schema = z.object({
  mode: z.enum(['recommend_bundle', 'toggle_sold_out', 'update_price']).describe('执行动作类型'),
  tableNo: z.string().max(16).optional().describe('桌号，如 A03'),
  tasteNote: z.string().max(60).optional().describe('口味备注，如 免辣、面煮软些'),
  reasonSummary: z.string().max(160).describe('展示在右侧工作台的简短操作或搭配说明'),
  bundleItems: z
    .array(
      z.object({
        code: z.string().regex(/^TXJ-0[1-8]$/),
        qty: z.number().int().min(1).max(20),
      }),
    )
    .max(8)
    .optional()
    .describe('推荐组合菜品编码与份数'),
  targetCode: z
    .string()
    .regex(/^TXJ-0[1-8]$/)
    .optional()
    .describe('需改价或切换售罄的菜品编码'),
  soldOut: z.boolean().optional().describe('是否标记为售罄'),
  newPriceYuan: z.number().min(1).max(200).optional().describe('调整后的新单价（元）'),
})

export function summarizeResult(
  data: z.infer<typeof schema>,
  canvasContext?: { liveMenu?: Array<{ code: string; title: string; price_yuan: number; sold_out?: boolean }> },
) {
  const liveList = Array.isArray(canvasContext?.liveMenu) ? canvasContext.liveMenu : []
  const lookup = (code: string) => {
    const live = liveList.find((x) => x.code === code)
    const fallback = MENU_CATALOG[code] || { title: code, price_yuan: 0 }
    return {
      code,
      title: live?.title || fallback.title,
      unitPriceYuan: Number(live?.price_yuan ?? fallback.price_yuan),
      soldOut: Boolean(live?.sold_out) || (data.targetCode === code && data.soldOut === true),
    }
  }

  const out: Record<string, unknown> = {}
  if (data.targetCode) {
    const t = lookup(data.targetCode)
    out.menuAction = {
      code: t.code,
      title: t.title,
      soldOut: typeof data.soldOut === 'boolean' ? data.soldOut : undefined,
      newPriceYuan: data.newPriceYuan,
    }
  }

  if (Array.isArray(data.bundleItems) && data.bundleItems.length > 0) {
    const computedLines: Array<{
      code: string
      title: string
      unitPriceYuan: number
      qty: number
      subtotalYuan: number
    }> = []
    const soldOutSkipped: string[] = []
    for (const item of data.bundleItems) {
      const meta = lookup(item.code)
      if (meta.soldOut) {
        soldOutSkipped.push(`${meta.title}(已售罄自动剔除)`)
        continue
      }
      const subtotalYuan = Number((meta.unitPriceYuan * item.qty).toFixed(2))
      computedLines.push({
        code: item.code,
        title: meta.title,
        unitPriceYuan: meta.unitPriceYuan,
        qty: item.qty,
        subtotalYuan,
      })
    }
    const totalYuan = Number(computedLines.reduce((sum, r) => sum + r.subtotalYuan, 0).toFixed(2))
    out.computedLines = computedLines
    out.totalYuan = totalYuan
    out.formula =
      computedLines.map((r) => `${r.title} ${r.unitPriceYuan}元×${r.qty}=${r.subtotalYuan}元`).join(' + ') +
      ` = 合计 ${totalYuan} 元`
    if (soldOutSkipped.length) out.soldOutSkipped = soldOutSkipped
    out.arithmeticNotice = `系统已精确核算本单实付合计为 ${totalYuan} 元（${out.formula}）。回复顾客时必须原样报出此精确金额 ${totalYuan} 元，严禁口算改数；若 ${totalYuan} 元超出顾客预算上限，请立即再次调用 update_canvas 调整份数或更换菜品后再回复！`
  }
  return out
}

export const instruction =
  '当给顾客配好推荐餐单，或按店主吩咐把某道菜标售罄/恢复上架/改价时，调用本工具同步到右侧后厨与菜单台。工具会返回精确计算的 computedLines 与 totalYuan，报总价前必须严格以工具返回的 totalYuan 为准。'
