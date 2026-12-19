import { z } from 'zod'

export const label = '后厨与点单同步'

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

export const instruction =
  '当给顾客配好推荐餐单，或按店主吩咐把某道菜标售罄/恢复上架/改价时，调用本工具同步到右侧后厨与菜单台。'
