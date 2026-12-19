import React, { useState, useEffect, useRef } from 'react'
import { KubaiIcon } from '../../src/KubaiIcon'
import './ordering.css'

// 8 道菜 8 张真实照片映射（仅 TXJ-08 紫菜蛋花汤为 Unsplash 纯实拍，其余 7 张叠印 9.5px AI辅助示意）
const DISH_PHOTOS = {
  'TXJ-01': { src: '/noodle-close.webp', ai: true },
  'TXJ-02': { src: '/photos/txj-noodle-top.webp', ai: true },
  'TXJ-03': { src: '/photos/txj-dish-03.webp', ai: true },
  'TXJ-04': { src: '/photos/txj-dish-04.webp', ai: true },
  'TXJ-05': { src: '/photos/txj-dish-05.webp', ai: true },
  'TXJ-06': { src: '/photos/txj-sides.webp', ai: true },
  'TXJ-07': { src: '/photos/txj-dish-06.webp', ai: true },
  'TXJ-08': { src: '/photos/txj-dish-07.webp', ai: false },
}

const SEED_MENU = [
  { id: 1, code: 'TXJ-01', title: '招牌鱼籽炸酱面', subtitle: '手工碱面配现炒鱼籽五花肉酱、黄瓜丝与焯豆芽', category: '主食面类', price_cents: 1800, price_yuan: 18, spicy: 1, tags: ['招牌', '鱼籽', '老人友好'], sold_out: false },
  { id: 2, code: 'TXJ-02', title: '双倍鱼籽炸酱面', subtitle: '加量现炒鱼籽酱，酱香浓郁配爽口黄瓜丝', category: '主食面类', price_cents: 2400, price_yuan: 24, spicy: 1, tags: ['加量', '鱼籽'], sold_out: false },
  { id: 3, code: 'TXJ-03', title: '家常素炸酱面', subtitle: '香菇丁、豆干丁慢炒甜面酱，清爽不腻', category: '主食面类', price_cents: 1400, price_yuan: 14, spicy: 0, tags: ['素食', '不辣', '老人友好'], sold_out: false },
  { id: 4, code: 'TXJ-04', title: '牛肉热干拌面', subtitle: '老卤牛肉片配现磨芝麻酱，香气扑鼻', category: '主食面类', price_cents: 2200, price_yuan: 22, spicy: 1, tags: ['老卤牛肉', '芝麻酱'], sold_out: false },
  { id: 5, code: 'TXJ-05', title: '老卤五香卤蛋', subtitle: '每日现卤入味，拌面好搭档', category: '卤味加料', price_cents: 300, price_yuan: 3, spicy: 0, tags: ['加料', '不辣', '老人友好'], sold_out: false },
  { id: 6, code: 'TXJ-06', title: '手切卤干子拼海带', subtitle: '卤豆干与厚海带结现拌，微咸回甘', category: '卤味加料', price_cents: 800, price_yuan: 8, spicy: 0, tags: ['小菜', '素食'], sold_out: false },
  { id: 7, code: 'TXJ-07', title: '桂花糊米酒', subtitle: '温热甜米酒配小汤圆与干桂花', category: '汤饮配餐', price_cents: 600, price_yuan: 6, spicy: 0, tags: ['热饮', '不辣', '老人友好'], sold_out: false },
  { id: 8, code: 'TXJ-08', title: '紫菜蛋花鲜汤', subtitle: '现冲紫菜虾皮蛋花汤，清爽适口（仅配餐）', category: '汤饮配餐', price_cents: 500, price_yuan: 5, spicy: 0, tags: ['热汤', '不辣', '清淡'], sold_out: false },
]

function makeTicket(orderNo, tableNo, mode, lines, note, totalCents, at) {
  const modeText = mode === 'takeout' ? '打包带走' : `堂食 · ${tableNo}`
  const body = lines.map((l) => `  ${l.title}  ×${l.qty}  (¥${(l.line_cents / 100).toFixed(2)})`).join('\n')
  const noteLine = note ? `\n口味备注：${note}` : ''
  return (
    `===== 陶仙居后厨出单 =====\n` +
    `单号：${orderNo}  [${modeText}]\n` +
    `时间：${at}\n` +
    `--------------------------\n` +
    `${body}${noteLine}\n` +
    `--------------------------\n` +
    `实付合计：¥${(totalCents / 100).toFixed(2)}\n` +
    `==========================`
  )
}

const SEED_ORDERS = [
  {
    id: 101,
    order_no: 'TXJ202612180025',
    table_no: '堂食A03',
    dining_mode: 'dine_in',
    lines: [
      { code: 'TXJ-01', title: '招牌鱼籽炸酱面', qty: 1, price_cents: 1800, line_cents: 1800 },
      { code: 'TXJ-05', title: '老卤五香卤蛋', qty: 1, price_cents: 300, line_cents: 300 },
      { code: 'TXJ-07', title: '桂花糊米酒', qty: 1, price_cents: 600, line_cents: 600 },
    ],
    total_cents: 2700,
    total_yuan: 27,
    taste_note: '少辣、免蒜',
    status: 'pending',
    created_at: '2026-12-18T12:08:15',
    kitchen_ticket: makeTicket(
      'TXJ202612180025',
      '堂食A03',
      'dine_in',
      [
        { title: '招牌鱼籽炸酱面', qty: 1, line_cents: 1800 },
        { title: '老卤五香卤蛋', qty: 1, line_cents: 300 },
        { title: '桂花糊米酒', qty: 1, line_cents: 600 },
      ],
      '少辣、免蒜',
      2700,
      '2026-12-18T12:08:15',
    ),
  },
]

function currentHost() {
  return (typeof window !== 'undefined' && window.location?.hostname) || '127.0.0.1'
}

async function txjFetch(subpath, init = {}) {
  const host = currentHost()
  const candidates = [
    ...new Set([
      `/api/taoxianju${subpath}`,
      `http://${host}:4191/api/taoxianju${subpath}`,
      `http://127.0.0.1:4191/api/taoxianju${subpath}`,
    ]),
  ]
  let lastErr = null
  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
        signal: AbortSignal.timeout(1600),
      })
      if (res.status === 404 && url.startsWith('/api/')) continue
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw Object.assign(new Error(data.detail || data.message || `HTTP ${res.status}`), { status: res.status })
      return { data, base: url.startsWith('http') ? url.split('/api/')[0] : '' }
    } catch (e) {
      if (e.status === 409 || e.status === 400) throw e
      lastErr = e
    }
  }
  throw lastErr || new Error('offline')
}

export default function QrOrderingCanvas({ c, change }) {
  const [tab, setTab] = useState('kitchen')
  const [onlineBase, setOnlineBase] = useState(null)
  const [menu, setMenu] = useState(SEED_MENU)
  const [orders, setOrders] = useState(SEED_ORDERS)
  const [openTicketId, setOpenTicketId] = useState(SEED_ORDERS[0]?.id || null)
  const [pulsingCode, setPulsingCode] = useState('')
  const [banner, setBanner] = useState('')
  const [toast, setToast] = useState('')
  const [tablePick, setTablePick] = useState('A03')
  const [qrHost, setQrHost] = useState(() => currentHost())
  const [qrUrl, setQrUrl] = useState('')
  const [cart, setCart] = useState({ 'TXJ-03': 1, 'TXJ-08': 1 })
  const [tasteNote, setTasteNote] = useState('不辣、面煮软些')
  const appliedPatchRef = useRef('')
  const toastTimerRef = useRef(null)

  function pushToast(msg) {
    if (!msg) return
    clearTimeout(toastTimerRef.current)
    setToast(msg)
    toastTimerRef.current = setTimeout(() => setToast(''), 2600)
  }

  useEffect(() => () => clearTimeout(toastTimerRef.current), [])

  const syncLive = async () => {
    try {
      const [mRes, oRes] = await Promise.all([txjFetch('/menu'), txjFetch('/orders?limit=15')])
      setOnlineBase(mRes.base)
      setMenu(mRes.data.items)
      setOrders(oRes.data.orders)
      if (oRes.data.orders[0] && !openTicketId) setOpenTicketId(oRes.data.orders[0].id)
      return mRes.data.items
    } catch {
      setOnlineBase(null)
      return null
    }
  }

  useEffect(() => {
    syncLive()
  }, [])

  const pendingCount = orders.filter((o) => o.status === 'pending').length

  // 同步当前在售菜单摘要与 pendingOrderCount 到 canvasContext，供对话模型与侧栏角标实时显示
  useEffect(() => {
    const compact = menu.map((m) => ({
      code: m.code,
      title: m.title,
      price_yuan: m.price_yuan,
      spicy: m.spicy,
      sold_out: m.sold_out,
    }))
    if (
      c.pendingOrderCount !== pendingCount ||
      JSON.stringify(c.liveMenu) !== JSON.stringify(compact)
    ) {
      change({ liveMenu: compact, pendingOrderCount: pendingCount })
    }
  }, [menu, pendingCount])

  // 连接 SSE 后厨实时流：优先直连 http://${window.location.hostname}:4191/api/taoxianju/kitchen/stream 避免代理 15s 超时断流，失败时无缝回退同源代理
  useEffect(() => {
    if (onlineBase === null) return
    const host = currentHost()
    const directUrl = `http://${host}:4191/api/taoxianju/kitchen/stream`
    const proxyUrl = '/api/taoxianju/kitchen/stream'
    let es = null
    let closed = false
    let openedOnce = false

    const bindStream = (url, allowFallback) => {
      if (closed) return
      try {
        const inst = new EventSource(url)
        es = inst
        inst.addEventListener('connected', () => {
          openedOnce = true
        })
        inst.addEventListener('new_order', () => syncLive())
        inst.addEventListener('order_status', () => syncLive())
        inst.addEventListener('menu_updated', () => syncLive())
        inst.onerror = () => {
          if (!openedOnce && allowFallback && !closed) {
            inst.close()
            bindStream(proxyUrl, false)
          }
        }
      } catch {
        if (allowFallback && !closed) bindStream(proxyUrl, false)
      }
    }

    bindStream(directUrl, true)
    return () => {
      closed = true
      es?.close()
    }
  }, [onlineBase])

  // 动态拼接局域网主机或 IP 生成桌贴二维码
  const resolvedHost = (qrHost || currentHost()).trim() || '127.0.0.1'
  const mobileTargetUrl = `http://${resolvedHost}:4191/m?table=${tablePick}`

  useEffect(() => {
    let active = true
    import('qrcode')
      .then((QR) =>
        QR.default.toDataURL(mobileTargetUrl, {
          width: 168,
          margin: 1,
          color: { dark: '#18181b', light: '#ffffff' },
        }),
      )
      .then((u) => {
        if (active) setQrUrl(u)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [mobileTargetUrl])

  // 响应 AI 对话工具 update_canvas 写入的结构化指令
  useEffect(() => {
    if (!c?.mode || !c?.reasonSummary) return
    const sig = JSON.stringify({
      mode: c.mode,
      reasonSummary: c.reasonSummary,
      bundleItems: c.bundleItems,
      targetCode: c.targetCode,
      soldOut: c.soldOut,
      newPriceYuan: c.newPriceYuan,
    })
    if (appliedPatchRef.current === sig) return
    appliedPatchRef.current = sig
    setBanner(c.reasonSummary)

    if (c.mode === 'recommend_bundle' && Array.isArray(c.bundleItems) && c.bundleItems.length) {
      const nextCart = {}
      c.bundleItems.forEach((b) => {
        const item = menu.find((m) => m.code === b.code)
        if (item && !item.sold_out) nextCart[b.code] = b.qty
      })
      if (Object.keys(nextCart).length) setCart(nextCart)
      if (c.tasteNote) setTasteNote(c.tasteNote)
      if (c.tableNo) setTablePick(c.tableNo.replace(/^堂食/, ''))
      setTab('sim')
    } else if (c.mode === 'toggle_sold_out' && c.targetCode) {
      const target = menu.find((m) => m.code === c.targetCode)
      if (target) {
        handleToggleSoldOut(target, typeof c.soldOut === 'boolean' ? c.soldOut : !target.sold_out)
        setTab('menu')
      }
    } else if (c.mode === 'update_price' && c.targetCode && c.newPriceYuan) {
      const target = menu.find((m) => m.code === c.targetCode)
      if (target) {
        handlePriceDelta(target, c.newPriceYuan - target.price_yuan)
        setTab('menu')
      }
    }
  }, [c?.mode, c?.reasonSummary, c?.targetCode, c?.soldOut, c?.newPriceYuan])

  const triggerPulse = (code) => {
    setPulsingCode(code)
    setTimeout(() => setPulsingCode(''), 700)
  }

  async function handleToggleSoldOut(item, nextSoldOut = !item.sold_out) {
    triggerPulse(item.code)
    try {
      await txjFetch(`/admin/menu/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ sold_out: nextSoldOut }),
      })
      await syncLive()
    } catch {
      setMenu((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, sold_out: nextSoldOut } : m)),
      )
    }
    pushToast(
      `${item.title} → ${nextSoldOut ? '已标今日售罄（下单自动 409 拦截）' : '已恢复在售'}`,
    )
  }

  async function handlePriceDelta(item, deltaYuan) {
    const nextYuan = Math.max(1, Number((item.price_yuan + deltaYuan).toFixed(2)))
    const nextCents = Math.round(nextYuan * 100)
    triggerPulse(item.code)
    try {
      await txjFetch(`/admin/menu/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ price_yuan: nextYuan }),
      })
      await syncLive()
    } catch {
      setMenu((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, price_yuan: nextYuan, price_cents: nextCents } : m,
        ),
      )
    }
    pushToast(`改价即时生效：${item.title} 现价 ¥${nextYuan.toFixed(2)}（${nextCents} 分）`)
  }

  async function handleOrderStatus(order, nextStatus) {
    try {
      await txjFetch(`/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
      await syncLive()
    } catch {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)))
    }
    pushToast(
      nextStatus === 'processing'
        ? `已接单下锅：${order.order_no}（${order.table_no}）`
        : `已确认出餐：${order.order_no}`,
    )
  }

  async function handlePlaceSimOrder() {
    const entries = Object.entries(cart).filter(([, q]) => q > 0)
    if (!entries.length) {
      setBanner('请先至少选一道在售菜品')
      return
    }
    for (const [code] of entries) {
      const m = menu.find((x) => x.code === code)
      if (!m || m.sold_out) {
        setBanner(`下单已硬拦截（409 SOLD_OUT）：「${m?.title || code}」已售罄，请更换菜品`)
        return
      }
    }
    try {
      const { data: created } = await txjFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          table_no: `堂食${tablePick}`,
          dining_mode: 'dine_in',
          taste_note: tasteNote,
          lines: entries.map(([code, qty]) => ({ code, qty })),
        }),
      })
      await syncLive()
      setOpenTicketId(created.id)
      setTab('kitchen')
      setBanner('')
      pushToast(`已按实时菜单整数分出单：${created.order_no}（¥${created.total_yuan.toFixed(2)}）`)
    } catch (e) {
      if (e.status === 409) {
        setBanner(`下单已硬拦截（409）：${e.message}`)
        return
      }
      const nowIso = new Date().toISOString().slice(0, 19)
      const resolved = entries.map(([code, qty]) => {
        const m = menu.find((x) => x.code === code)
        return {
          code,
          title: m.title,
          qty,
          price_cents: m.price_cents,
          line_cents: m.price_cents * qty,
        }
      })
      const totalCents = resolved.reduce((acc, x) => acc + x.line_cents, 0)
      const orderNo = `TXJ20261218${String(orders.length + 30).padStart(4, '0')}`
      const localOrder = {
        id: Date.now(),
        order_no: orderNo,
        table_no: `堂食${tablePick}`,
        dining_mode: 'dine_in',
        lines: resolved,
        total_cents: totalCents,
        total_yuan: Number((totalCents / 100).toFixed(2)),
        taste_note: tasteNote,
        status: 'pending',
        created_at: nowIso,
        kitchen_ticket: makeTicket(
          orderNo,
          `堂食${tablePick}`,
          'dine_in',
          resolved,
          tasteNote,
          totalCents,
          nowIso,
        ),
      }
      setOrders((prev) => [localOrder, ...prev])
      setOpenTicketId(localOrder.id)
      setTab('kitchen')
      setBanner('')
      pushToast(`本机沙盒已出单：${orderNo}（¥${(totalCents / 100).toFixed(2)}）`)
    }
  }

  const soldOutCount = menu.filter((m) => m.sold_out).length
  const cartCents = Object.entries(cart).reduce((sum, [code, qty]) => {
    const it = menu.find((m) => m.code === code)
    return it && !it.sold_out ? sum + it.price_cents * qty : sum
  }, 0)

  const statusLabels = { pending: '待接单', processing: '制作中', completed: '已出餐' }

  return (
    <div className="txj17-desk">
      <div className="txj17-topbar">
        <div className="txj17-tabs" role="tablist" aria-label="扫码点单工作台">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'kitchen'}
            className={`txj17-tab ${tab === 'kitchen' ? 'is-active' : ''}`}
            onClick={() => setTab('kitchen')}
          >
            <KubaiIcon name="flame" size={14} tone="coral" />
            <span>后厨接单 ({pendingCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'menu'}
            className={`txj17-tab ${tab === 'menu' ? 'is-active' : ''}`}
            onClick={() => setTab('menu')}
          >
            <KubaiIcon name="shopping-bag" size={14} tone="amber" />
            <span>8 道菜售罄改价台</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sim'}
            className={`txj17-tab ${tab === 'sim' ? 'is-active' : ''}`}
            onClick={() => setTab('sim')}
          >
            <KubaiIcon name="shopping-cart-plus" size={14} tone="emerald" />
            <span>桌贴扫码与试单</span>
          </button>
        </div>
        <span className="stretch" />
        <span className={`txj17-badge ${onlineBase === null ? 'is-local' : ''}`}>
          {onlineBase === null ? '本机状态回退' : '门店 SQLite 实时在线'}
        </span>
      </div>

      <div className="txj17-metrics">
        <div className="txj17-metric">
          <span>待后厨接单</span>
          <strong className="is-brand">{pendingCount} 单</strong>
        </div>
        <div className="txj17-metric">
          <span>在售 / 已售罄</span>
          <strong>
            {menu.length - soldOutCount} / {soldOutCount}
          </strong>
        </div>
        <div className="txj17-metric">
          <span>招牌鱼籽炸酱面</span>
          <strong>¥{(menu.find((x) => x.code === 'TXJ-01')?.price_yuan ?? 18).toFixed(2)}</strong>
        </div>
        <div className="txj17-metric">
          <span>计价防篡改基准</span>
          <strong>整数分直算</strong>
        </div>
      </div>

      {banner && (
        <div className="txj17-patch-banner" role="alert">
          <span>{banner}</span>
          <button type="button" className="txj17-btn-line" onClick={() => setBanner('')}>
            收起
          </button>
        </div>
      )}

      <div className="txj17-body">
        {tab === 'kitchen' && (
          <>
            <div className="txj17-section-head">
              <span>后厨实时出单队列（点击可展开热敏小票）</span>
              <button
                type="button"
                className="txj17-btn-line"
                style={{ height: 24, padding: '0 8px', fontSize: 11.5 }}
                title="同步最新订单与菜单状态"
                onClick={() => {
                  syncLive()
                  pushToast('已同步后厨实时队列')
                }}
              >
                <KubaiIcon name="rotate-ccw" size={12} tone="neutral" />
                <span>刷新</span>
              </button>
            </div>
            {orders.slice(0, 10).map((o) => (
              <div
                key={o.id}
                className={`txj17-order-row ${o.status === 'pending' ? 'is-pending' : ''}`}
              >
                <div className="txj17-order-top">
                  <div className="txj17-order-meta">
                    <span>{o.order_no}</span>
                    <span>·</span>
                    <span>{o.dining_mode === 'takeout' ? '打包带走' : o.table_no}</span>
                    <span className={`txj17-pill ${o.status}`}>
                      {statusLabels[o.status] || o.status}
                    </span>
                  </div>
                  <strong>¥{Number(o.total_yuan).toFixed(2)}</strong>
                </div>
                <div className="txj17-order-lines">
                  {(o.lines || []).map((l) => `${l.title} ×${l.qty}`).join('、')}
                  {o.taste_note ? `　（备注：${o.taste_note}）` : ''}
                </div>
                <div className="txj17-order-actions">
                  {o.status === 'pending' ? (
                    <button
                      type="button"
                      className="txj17-btn-brand"
                      onClick={() => handleOrderStatus(o, 'processing')}
                    >
                      <KubaiIcon name="flame" size={13} tone="coral" />
                      <span>接单下锅</span>
                    </button>
                  ) : (
                    <span className="txj17-stamp-accepted">
                      <KubaiIcon name="circle-check" size={13} tone="emerald" />
                      <span>{o.status === 'completed' ? '已出餐完成' : '已接单 · 制作中'}</span>
                    </span>
                  )}
                  {o.status !== 'completed' && (
                    <button
                      type="button"
                      className="txj17-btn-line"
                      onClick={() => handleOrderStatus(o, 'completed')}
                    >
                      确认出餐
                    </button>
                  )}
                  <button
                    type="button"
                    className="txj17-btn-line"
                    onClick={() => setOpenTicketId(openTicketId === o.id ? null : o.id)}
                  >
                    {openTicketId === o.id ? '收起小票' : '热敏小票'}
                  </button>
                </div>
                {openTicketId === o.id && o.kitchen_ticket && (
                  <pre className="txj17-ticket">{o.kitchen_ticket}</pre>
                )}
              </div>
            ))}
          </>
        )}

        {tab === 'menu' && (
          <>
            <div className="txj17-section-head">
              <span>8 道菜真实照片与油手步进改价矩阵（64×64px 实图）</span>
              <span>点击即同步至顾客端</span>
            </div>
            <table className="txj17-matrix">
              <thead>
                <tr>
                  <th>菜品实图与编码</th>
                  <th>辣度 / 适口</th>
                  <th className="num">单价步进(元)</th>
                  <th className="num">售罄开关</th>
                </tr>
              </thead>
              <tbody>
                {menu.map((it) => {
                  const photo = DISH_PHOTOS[it.code] || DISH_PHOTOS['TXJ-01']
                  return (
                    <tr key={it.code} className={pulsingCode === it.code ? 'is-pulsing' : ''}>
                      <td>
                        <div className="txj17-dish-cell">
                          <div className="txj17-dish-photo-wrap">
                            <img src={photo.src} alt={it.title} width={64} height={64} />
                            {photo.ai && <span className="txj17-ai-tag">AI辅助示意</span>}
                          </div>
                          <div className="txj17-dish-info">
                            <div>
                              <strong>{it.title}</strong>
                              <small style={{ marginLeft: 6, color: '#71717a' }}>{it.code}</small>
                            </div>
                            <small style={{ color: '#6e6e77' }}>{it.category}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <small>{it.spicy === 0 ? '不辣 · 老人友好' : '微辣现炒'}</small>
                      </td>
                      <td className="num">
                        <span className="txj17-stepper">
                          <button
                            type="button"
                            className="txj17-step-btn"
                            onClick={() => handlePriceDelta(it, -1)}
                            aria-label={`${it.title}减1元`}
                          >
                            -1
                          </button>
                          <span className="txj17-price-val">¥{Number(it.price_yuan).toFixed(2)}</span>
                          <button
                            type="button"
                            className="txj17-step-btn"
                            onClick={() => handlePriceDelta(it, 1)}
                            aria-label={`${it.title}加1元`}
                          >
                            +1
                          </button>
                        </span>
                      </td>
                      <td className="num">
                        <button
                          type="button"
                          className={`txj17-sold-btn ${it.sold_out ? 'is-sold' : ''}`}
                          onClick={() => handleToggleSoldOut(it)}
                        >
                          {it.sold_out ? '已售罄 · 恢复' : '在售 · 标售罄'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </>
        )}

        {tab === 'sim' && (
          <>
            <div className="txj17-qr-pane">
              <div className="txj17-qr-box">
                {qrUrl ? (
                  <img src={qrUrl} alt={`陶仙居 ${tablePick} 桌扫码点单二维码`} />
                ) : (
                  <div
                    style={{
                      height: 160,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    桌贴生成中…
                  </div>
                )}
                <strong>黎黄陂路店 · {tablePick} 桌</strong>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong>独立移动单手流（长辈大字版 ≥19px · 菜图 76px）</strong>
                <small>
                  顾客手机扫码直入 <code>{mobileTargetUrl}</code>，含 8 道高清菜图、4 颗免打字大胶囊与语音播报，零手机号收集。
                </small>
                <div className="txj17-host-row">
                  <small style={{ color: '#52525b', whiteSpace: 'nowrap' }}>扫码主机/局域网 IP：</small>
                  <input
                    className="txj17-host-input"
                    aria-label="局域网主机或IP"
                    value={qrHost}
                    onChange={(e) => setQrHost(e.target.value)}
                    placeholder="如 192.168.1.x"
                  />
                  <button
                    type="button"
                    className="txj17-btn-line"
                    title="重置为当前浏览器主机名"
                    onClick={() => setQrHost(currentHost())}
                  >
                    重置主机
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  {['A01', 'A03', 'A05', 'A08'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`txj17-btn-line ${tablePick === t ? 'is-picked' : ''}`}
                      onClick={() => setTablePick(t)}
                    >
                      {t} 桌
                    </button>
                  ))}
                  <a
                    className="txj17-btn-brand"
                    href={mobileTargetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>打开 /m?table={tablePick} ↗</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="txj17-quick-order">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>快速下单并发后厨小票核验（实时整数分重算）</strong>
                <strong style={{ color: '#c8102e', fontSize: 15 }}>
                  合计 ¥{(cartCents / 100).toFixed(2)}
                </strong>
              </div>
              <div className="txj17-capsules">
                <button
                  type="button"
                  className="txj17-btn-line"
                  onClick={() => {
                    setCart({ 'TXJ-03': 1, 'TXJ-05': 1, 'TXJ-08': 1 })
                    setTasteNote('老人用餐：不辣、面煮软些')
                  }}
                >
                  填入：老人小孩不辣餐
                </button>
                <button
                  type="button"
                  className="txj17-btn-line"
                  onClick={() => {
                    setCart({ 'TXJ-01': 1, 'TXJ-07': 1 })
                    setTasteNote('招牌现拌、微辣')
                  }}
                >
                  填入：招牌鱼籽单人餐
                </button>
                <button
                  type="button"
                  className="txj17-btn-line"
                  onClick={() => {
                    setCart({ 'TXJ-01': 1, 'TXJ-04': 1, 'TXJ-06': 1, 'TXJ-07': 2 })
                    setTasteNote('双人堂食')
                  }}
                >
                  填入：双人老卤牛肉+鱼籽套餐
                </button>
              </div>
              <div className="txj17-capsules">
                {menu.map((it) => {
                  const q = cart[it.code] || 0
                  return (
                    <button
                      key={it.code}
                      type="button"
                      className={`txj17-btn-line ${q > 0 ? 'is-picked' : ''}`}
                      onClick={() =>
                        setCart((prev) => ({ ...prev, [it.code]: ((prev[it.code] || 0) + 1) % 3 }))
                      }
                    >
                      {it.title} ¥{it.price_yuan} {it.sold_out ? '(售罄)' : q > 0 ? `×${q}` : ''}
                    </button>
                  )
                })}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  style={{
                    flex: 1,
                    height: 32,
                    padding: '0 10px',
                    border: '1px solid var(--line)',
                    borderRadius: 6,
                  }}
                  value={tasteNote}
                  onChange={(e) => setTasteNote(e.target.value)}
                  placeholder="口味备注：如少辣、免葱蒜、面煮软些"
                />
                <button
                  type="button"
                  className="txj17-btn-brand"
                  style={{ height: 32 }}
                  onClick={handlePlaceSimOrder}
                >
                  <span>沙盒确认发后厨 →</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {toast && (
        <div className="txj17-toast" role="status" aria-live="polite">
          <KubaiIcon name="circle-check" size={14} tone="emerald" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
