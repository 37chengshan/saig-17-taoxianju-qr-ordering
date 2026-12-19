import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { KubaiIcon } from '../../src/KubaiIcon'
import './ordering.css'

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
  { id: 1, code: 'TXJ-01', title: '招牌鱼籽炸酱面', subtitle: '手工碱面 · 现炒鱼籽五花肉酱 · 黄瓜丝豆芽', category: '主食面类', price_cents: 1800, price_yuan: 18, spicy: 1, tags: ['招牌', '老人友好'], sold_out: false },
  { id: 2, code: 'TXJ-02', title: '双倍鱼籽炸酱面', subtitle: '双份现炒鱼籽肉酱 · 爽脆黄瓜丝', category: '主食面类', price_cents: 2400, price_yuan: 24, spicy: 1, tags: ['加量', '鱼籽'], sold_out: false },
  { id: 3, code: 'TXJ-03', title: '家常素炸酱面', subtitle: '香菇丁豆干丁慢炒甜面酱 · 清爽不腻', category: '主食面类', price_cents: 1400, price_yuan: 14, spicy: 0, tags: ['素食', '不辣'], sold_out: false },
  { id: 4, code: 'TXJ-04', title: '牛肉热干拌面', subtitle: '老卤牛肉片 · 现磨芝麻酱拌手工面', category: '主食面类', price_cents: 2200, price_yuan: 22, spicy: 1, tags: ['老卤牛肉', '芝麻酱'], sold_out: false },
  { id: 5, code: 'TXJ-05', title: '老卤五香卤蛋', subtitle: '每日现卤入味 · 拌面搭档', category: '卤味加料', price_cents: 300, price_yuan: 3, spicy: 0, tags: ['加料', '不辣'], sold_out: false },
  { id: 6, code: 'TXJ-06', title: '手切卤干子拼海带', subtitle: '卤豆干拼厚海带结 · 微咸回甘', category: '卤味加料', price_cents: 800, price_yuan: 8, spicy: 0, tags: ['小菜', '不辣'], sold_out: false },
  { id: 7, code: 'TXJ-07', title: '桂花糊米酒', subtitle: '温热甜米酒 · 小汤圆与干桂花', category: '汤饮配餐', price_cents: 600, price_yuan: 6, spicy: 0, tags: ['热饮', '不辣'], sold_out: false },
  { id: 8, code: 'TXJ-08', title: '紫菜蛋花鲜汤', subtitle: '现冲紫菜虾皮蛋花汤，清爽适口（仅配餐）', category: '汤饮配餐', price_cents: 500, price_yuan: 5, spicy: 0, tags: ['热汤', '清淡'], sold_out: false },
]

const QUICK_BUNDLES = [
  {
    id: 'elder',
    label: '老人小孩不辣餐',
    items: { 'TXJ-03': 1, 'TXJ-05': 1, 'TXJ-08': 1 },
    note: '老人小孩：不辣、面煮软些',
  },
  {
    id: 'solo',
    label: '招牌鱼籽单人餐',
    items: { 'TXJ-01': 1, 'TXJ-07': 1 },
    note: '现拌微辣',
  },
  {
    id: 'duo',
    label: '双人牛肉+鱼籽餐',
    items: { 'TXJ-01': 1, 'TXJ-04': 1, 'TXJ-06': 1, 'TXJ-07': 2 },
    note: '双人堂食少辣',
  },
]

const TASTE_PRESETS = ['不辣、面煮软些', '少辣、免蒜', '正常微辣', '打包面酱分装']
const CATEGORIES = ['全部', '主食面类', '卤味加料', '汤饮配餐']

function makeTicket(orderNo, tableNo, mode, lines, note, totalCents, at) {
  const modeText = mode === 'takeout' ? '打包带走' : '堂食 · ' + String(tableNo).replace(/^堂食[ ·]*/, '')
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
  {
    id: 100,
    order_no: 'TXJ202612180024',
    table_no: '堂食A08',
    dining_mode: 'dine_in',
    lines: [
      { code: 'TXJ-04', title: '牛肉热干拌面', qty: 1, price_cents: 2200, line_cents: 2200 },
      { code: 'TXJ-06', title: '手切卤干子拼海带', qty: 2, price_cents: 800, line_cents: 1600 },
    ],
    total_cents: 3800,
    total_yuan: 38,
    taste_note: '正常微辣',
    status: 'processing',
    created_at: '2026-12-18T11:56:40',
    kitchen_ticket: makeTicket(
      'TXJ202612180024',
      '堂食A08',
      'dine_in',
      [
        { title: '牛肉热干拌面', qty: 1, line_cents: 2200 },
        { title: '手切卤干子拼海带', qty: 2, line_cents: 1600 },
      ],
      '正常微辣',
      3800,
      '2026-12-18T11:56:40',
    ),
  },
  {
    id: 99,
    order_no: 'TXJ202612180023',
    table_no: '堂食A01',
    dining_mode: 'dine_in',
    lines: [
      { code: 'TXJ-03', title: '家常素炸酱面', qty: 1, price_cents: 1400, line_cents: 1400 },
      { code: 'TXJ-08', title: '紫菜蛋花鲜汤', qty: 1, price_cents: 500, line_cents: 500 },
    ],
    total_cents: 1900,
    total_yuan: 19,
    taste_note: '老人不辣、面煮软些',
    status: 'completed',
    created_at: '2026-12-18T11:42:09',
    kitchen_ticket: makeTicket(
      'TXJ202612180023',
      '堂食A01',
      'dine_in',
      [
        { title: '家常素炸酱面', qty: 1, line_cents: 1400 },
        { title: '紫菜蛋花鲜汤', qty: 1, line_cents: 500 },
      ],
      '老人不辣、面煮软些',
      1900,
      '2026-12-18T11:42:09',
    ),
  },
]

const STATUS_RANK = { pending: 1, processing: 2, completed: 3 }
const CATEGORY_TONE = {
  主食面类: 'amber',
  卤味加料: 'rose',
  汤饮配餐: 'sky',
}
const ORDER_PAGE_SIZE = 8

function cycleSort(prev, key) {
  if (prev.key !== key || prev.dir === 'none') return { key, dir: 'asc' }
  if (prev.dir === 'asc') return { key, dir: 'desc' }
  return { key: null, dir: 'none' }
}

function parseTimeMs(val) {
  const s = String(val || '').trim()
  if (!s) return 0
  const ts = Date.parse(s)
  if (!Number.isNaN(ts)) return ts
  const hm = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)
  if (hm) return Number(hm[1]) * 3600 + Number(hm[2]) * 60 + Number(hm[3] || 0)
  return 0
}

function stableSort(list, sort, getCol) {
  if (!sort.key || sort.dir === 'none') return list
  const spec = getCol(sort.key)
  if (!spec) return list
  const sign = sort.dir === 'asc' ? 1 : -1
  return list
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const va = spec.get(a.item)
      const vb = spec.get(b.item)
      let cmp = 0
      if (spec.type === 'number') {
        const na = Number(va)
        const nb = Number(vb)
        const aBad = Number.isNaN(na)
        const bBad = Number.isNaN(nb)
        if (aBad && bBad) cmp = 0
        else if (aBad) return 1
        else if (bBad) return -1
        else cmp = na - nb
      } else if (spec.type === 'time') {
        cmp = parseTimeMs(va) - parseTimeMs(vb)
      } else {
        cmp = String(va ?? '').localeCompare(String(vb ?? ''), 'zh-CN', { numeric: true })
      }
      return cmp !== 0 ? cmp * sign : a.idx - b.idx
    })
    .map((x) => x.item)
}

function SortTh({ label, colKey, sort, onSort, align = 'left' }) {
  const active = sort.key === colKey && sort.dir !== 'none'
  const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'
  const arrow = active ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'
  return (
    <th
      scope="col"
      tabIndex={0}
      aria-sort={ariaSort}
      className={`txj17-th-sort ${align === 'right' ? 'num' : ''} ${active ? 'is-sorted' : ''}`}
      onClick={() => onSort(colKey)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSort(colKey)
        }
      }}
    >
      <span className="txj17-th-inner">
        <span>{label}</span>
        <span className="txj17-sort-arrow" aria-hidden="true">
          {arrow}
        </span>
      </span>
    </th>
  )
}

function currentHost() {
  return (typeof window !== 'undefined' && window.location?.hostname) || '127.0.0.1'
}

import {ShopGate,shopRequest} from '../../src/ShopGate'
async function txjFetch(path,init){const data=await shopRequest(path,init);return {data,base:''}}

const ORDER_COLS = {
  order_no: { type: 'text', get: (o) => o.order_no },
  table_no: { type: 'text', get: (o) => (o.dining_mode === 'takeout' ? '打包带走' : o.table_no) },
  lines: {
    type: 'text',
    get: (o) => (o.lines || []).map((l) => `${l.title}×${l.qty}`).join('、'),
  },
  created_at: { type: 'time', get: (o) => o.created_at },
  total_cents: {
    type: 'number',
    get: (o) => o.total_cents ?? Math.round(Number(o.total_yuan || 0) * 100),
  },
  status: { type: 'number', get: (o) => STATUS_RANK[o.status] ?? 9 },
}

const MENU_COLS = {
  code: { type: 'text', get: (it) => `${it.code} ${it.title}` },
  category: { type: 'text', get: (it) => it.category },
  spicy: { type: 'number', get: (it) => it.spicy },
  price_cents: { type: 'number', get: (it) => it.price_cents },
  sold_out: { type: 'number', get: (it) => (it.sold_out ? 1 : 0) },
}

export default function StorePanel(props){return <ShopGate><QrOrderingCanvas {...props}/></ShopGate>}
function QrOrderingCanvas({
  c,
  change,
  patchMeta,
  standalone = false,
  authUser = null,
  onOpenAuth,
}) {
  const [tab, setTab] = useState('order')
  const [activeCat, setActiveCat] = useState('全部')
  const [onlineBase, setOnlineBase] = useState(null)
  const [menu, setMenu] = useState([])
  const [orders, setOrders] = useState([])
  const [openTicketId, setOpenTicketId] = useState(null)
  const [pulsingCode, setPulsingCode] = useState('')
  const [syncNote, setSyncNote] = useState('')
  const [toast, setToast] = useState('')
  const [tablePick, setTablePick] = useState(c?.orderDraft?.tablePick || 'A03')
  const [diningMode, setDiningMode] = useState(c?.orderDraft?.diningMode || 'dine_in')
  const [qrHost, setQrHost] = useState(() => currentHost())
  const [qrUrl, setQrUrl] = useState('')
  const [cart, setCart] = useState(()=>c?.orderDraft?.cart || {})
  const [tasteNote, setTasteNote] = useState(c?.orderDraft?.tasteNote || '')
  useEffect(()=>{
    const orderDraft=Object.keys(cart).length ? {cart,tablePick,diningMode,tasteNote} : null
    if(JSON.stringify(c?.orderDraft??null)!==JSON.stringify(orderDraft)) change?.({orderDraft})
  },[cart,tablePick,diningMode,tasteNote])
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false)
  const [cartBump, setCartBump] = useState(false)
  const [orderSort, setOrderSort] = useState({ key: null, dir: 'none' })
  const [orderPage, setOrderPage] = useState(1)
  const [menuSort, setMenuSort] = useState({ key: null, dir: 'none' })

  const appliedPatchRef = useRef('')
  const lastPatchSeqRef = useRef(0)
  const toastTimerRef = useRef(null)
  const bumpTimerRef = useRef(null)
  const cartAnchorRef = useRef(null)
  const flyLayerRef = useRef(null)

  const pushToast = useCallback((msg) => {
    if (!msg) return
    clearTimeout(toastTimerRef.current)
    setToast(msg)
    toastTimerRef.current = setTimeout(() => setToast(''), 2400)
  }, [])

  const triggerCartBump = useCallback(() => {
    clearTimeout(bumpTimerRef.current)
    setCartBump(false)
    requestAnimationFrame(() => {
      setCartBump(true)
      bumpTimerRef.current = setTimeout(() => setCartBump(false), 260)
    })
  }, [])

  // 二次贝塞尔抛物线飞入购物车 + 落袋微弹
  const launchParabolicFly = useCallback(
    (sourceEl) => {
      const targetEl = cartAnchorRef.current
      const layerEl = flyLayerRef.current
      if (
        !sourceEl ||
        !targetEl ||
        !layerEl ||
        (typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      ) {
        triggerCartBump()
        return
      }
      const sRect = sourceEl.getBoundingClientRect()
      const tRect = targetEl.getBoundingClientRect()
      if (!sRect.width || !tRect.width) {
        triggerCartBump()
        return
      }
      const sx = sRect.left + sRect.width / 2
      const sy = sRect.top + sRect.height / 2
      const tx = tRect.left + tRect.width / 2
      const ty = tRect.top + tRect.height / 2
      const cx = (sx + tx) * 0.5
      const cy = Math.min(sy, ty) - Math.max(68, Math.abs(tx - sx) * 0.24)

      const dot = document.createElement('span')
      dot.className = 'txj17-fly-ball'
      dot.style.transform = `translate3d(${sx - 7}px, ${sy - 7}px, 0) scale(1)`
      layerEl.appendChild(dot)

      const duration = 350
      const t0 = performance.now()
      const step = (now) => {
        const raw = Math.min(1, (now - t0) / duration)
        const t = 1 - Math.pow(1 - raw, 1.65)
        const inv = 1 - t
        const x = inv * inv * sx + 2 * inv * t * cx + t * t * tx
        const y = inv * inv * sy + 2 * inv * t * cy + t * t * ty
        const sc = 1.06 - 0.44 * t
        dot.style.transform = `translate3d(${x - 7}px, ${y - 7}px, 0) scale(${sc.toFixed(3)})`
        dot.style.opacity = raw > 0.86 ? String(Math.max(0.2, (1 - raw) * 7)) : '1'
        if (raw < 1) {
          requestAnimationFrame(step)
        } else {
          dot.remove()
          triggerCartBump()
        }
      }
      requestAnimationFrame(step)
    },
    [triggerCartBump],
  )

  useEffect(
    () => () => {
      clearTimeout(toastTimerRef.current)
      clearTimeout(bumpTimerRef.current)
    },
    [],
  )

  const syncLive = async () => {
    try {
      const [mRes, oRes] = await Promise.all([txjFetch('/menu'), txjFetch('/orders?limit=24')])
      setOnlineBase(mRes.base)
      setMenu(mRes.data.items);setSyncNote('')
      setCart(prev=>{
        const lines=Object.entries(prev).filter(([code])=>mRes.data.items.some(it=>it.code===code&&!it.sold_out))
        return lines.length===Object.keys(prev).length?prev:Object.fromEntries(lines)
      })
      setOrders(oRes.data.orders)
      if (oRes.data.orders[0] && !openTicketId) setOpenTicketId(oRes.data.orders[0].id)
      return mRes.data.items
    } catch {
      setOnlineBase(null);setSyncNote('无法同步门店，请稍后重试')
      return null
    }
  }

  useEffect(() => {
    syncLive()
  }, [])

  const pendingCount = orders.filter((o) => o.status === 'pending').length

  useEffect(() => {
    const compact = menu.map((m) => ({
      code: m.code,
      title: m.title,
      price_yuan: m.price_yuan,
      spicy: m.spicy,
      sold_out: m.sold_out,
    }))
    if (
      c?.pendingOrderCount !== pendingCount ||
      JSON.stringify(c?.liveMenu) !== JSON.stringify(compact)
    ) {
      change?.({ liveMenu: compact, pendingOrderCount: pendingCount })
    }
  }, [menu, pendingCount])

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

    bindStream(proxyUrl, false)
    return () => {
      closed = true
      es?.close()
    }
  }, [onlineBase])

  const resolvedHost = (qrHost || currentHost()).trim() || '127.0.0.1'
  const mobileTargetUrl = `http://${resolvedHost}:4191/m?table=${tablePick}`

  useEffect(() => {
    if (tab !== 'menu') return
    let active = true
    import('qrcode')
      .then((QR) =>
        QR.default.toDataURL(mobileTargetUrl, {
          width: 148,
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
  }, [mobileTargetUrl, tab])

  useEffect(() => {
    const applyOne = (p, soldOutTracker) => {
      if (!p?.mode || !p?.reasonSummary) return false
      let touchedBundle = false
      let touchedMenu = false
      if (p.targetCode && (p.mode === 'toggle_sold_out' || typeof p.soldOut === 'boolean')) {
        const target = menu.find((m) => m.code === p.targetCode)
        if (target) {
          const nextSo = typeof p.soldOut === 'boolean' ? p.soldOut : !target.sold_out
          soldOutTracker.set(p.targetCode, nextSo)
          handleToggleSoldOut(target, nextSo)
          touchedMenu = true
        }
      }
      if (p.targetCode && p.newPriceYuan && (p.mode === 'update_price' || typeof p.newPriceYuan === 'number')) {
        const target = menu.find((m) => m.code === p.targetCode)
        if (target) {
          handlePriceDelta(target, p.newPriceYuan - target.price_yuan)
          touchedMenu = true
        }
      }
      if (Array.isArray(p.bundleItems) && p.bundleItems.length) {
        const nextCart = {}
        p.bundleItems.forEach((b) => {
          const item = menu.find((m) => m.code === b.code)
          const isSoldOut = soldOutTracker.has(b.code) ? soldOutTracker.get(b.code) : item?.sold_out
          if (item && !isSoldOut) nextCart[b.code] = b.qty
        })
        if (Object.keys(nextCart).length) {
          setCart(nextCart)
          triggerCartBump()
        }
        if (p.tasteNote) setTasteNote(p.tasteNote)
        if (p.tableNo) {
          const cleanTable = p.tableNo.replace(/^堂食/, '').trim()
          if (cleanTable) {
            setDiningMode('dine_in')
            setTablePick(cleanTable)
          }
        }
        touchedBundle = true
      }
      return { touchedBundle, touchedMenu, summary: p.reasonSummary }
    }

    const soldOutTracker = new Map()
    const pendingQueue = Array.isArray(patchMeta?.queue)
      ? patchMeta.queue.filter((item) => item.seq > lastPatchSeqRef.current)
      : []

    if (pendingQueue.length > 0) {
      const summaries = []
      let anyBundle = false
      let anyMenu = false
      for (const item of pendingQueue) {
        lastPatchSeqRef.current = item.seq
        const res = applyOne(item.payload, soldOutTracker)
        if (res) {
          if (res.summary && !summaries.includes(res.summary)) summaries.push(res.summary)
          if (res.touchedBundle) anyBundle = true
          if (res.touchedMenu) anyMenu = true
        }
      }
      if (summaries.length && !anyMenu) setSyncNote(summaries.join(' · '))
      if (anyBundle) setTab('order')
      else if (anyMenu) setTab('menu')
      return
    }

    // Stored canvas snapshots are not new mutation requests.
  }, [patchMeta?.seq, c?.mode, c?.reasonSummary, c?.targetCode, c?.soldOut, c?.newPriceYuan])

  const triggerPulse = (code) => {
    setPulsingCode(code)
    setTimeout(() => setPulsingCode(''), 700)
  }

  function adjustDishQty(item, delta, ev) {
    if (item.sold_out && delta > 0) {
      pushToast(`「${item.title}」今日已售罄`)
      return
    }
    setCart((prev) => {
      const cur = prev[item.code] || 0
      const next = Math.max(0, Math.min(20, cur + delta))
      const copy = { ...prev }
      if (next === 0) delete copy[item.code]
      else copy[item.code] = next
      return copy
    })
    if (delta > 0) {
      launchParabolicFly(ev?.currentTarget)
    }
  }

  function applyQuickBundle(bundle, ev) {
    const nextCart = {}
    let skipped = 0
    Object.entries(bundle.items).forEach(([code, qty]) => {
      const item = menu.find((m) => m.code === code)
      if (item && !item.sold_out) nextCart[code] = qty
      else skipped++
    })
    if (!Object.keys(nextCart).length) {
      pushToast('该套餐所含菜品当前已售罄')
      return
    }
    setCart(nextCart)
    setTasteNote(bundle.note)
    launchParabolicFly(ev?.currentTarget)
    pushToast(
      skipped > 0
        ? `已配好「${bundle.label}」（已剔除售罄项）`
        : `已配好「${bundle.label}」`,
    )
  }

  async function handleToggleSoldOut(item, nextSoldOut = !item.sold_out) {
    triggerPulse(item.code)
    try {
      await txjFetch(`/admin/menu/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ sold_out: nextSoldOut }),
      })
      await syncLive()
    } catch(e) {setSyncNote(e.message||'未能保存售罄状态');return}
    if (nextSoldOut) {
      setCart((prev) => {
        if (!prev[item.code]) return prev
        const copy = { ...prev }
        delete copy[item.code]
        return copy
      })
    }
    pushToast(`${item.title} → ${nextSoldOut ? '已标售罄' : '已恢复在售'}`)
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
    } catch(e) {setSyncNote(e.message||'未能保存价格');return}
    pushToast(`${item.title} 现价 ¥${nextYuan.toFixed(2)}`)
  }

  async function handleOrderStatus(order, nextStatus) {
    try {
      await txjFetch(`/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
      await syncLive()
    } catch(e) {setSyncNote(e.message||'未能更新订单');return}
    pushToast(
      nextStatus === 'processing'
        ? `已接单：${order.order_no.slice(-6)}`
        : `已出餐：${order.order_no.slice(-6)}`,
    )
  }

  const placing=useRef(false),[isPlacing,setPlacing]=useState(false)
  async function handlePlaceOrder() {
    if(placing.current)return
    const entries = Object.entries(cart).filter(([, q]) => q > 0)
    if (!entries.length) {
      pushToast('请先加选至少 1 道在售菜品')
      return
    }
    for (const [code] of entries) {
      const m = menu.find((x) => x.code === code)
      if (!m || m.sold_out) {
        setSyncNote(`下单拦截（409）：「${m?.title || code}」已售罄，请更换`)
        return
      }
    }
    placing.current=true;setPlacing(true)
    const tableLabel = diningMode === 'takeout' ? '打包外带' : `堂食${tablePick}`
    try {
      const { data: created } = await txjFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          table_no: tableLabel,
          dining_mode: diningMode,
          taste_note: tasteNote,
          lines: entries.map(([code, qty]) => ({ code, qty })),
        }),
      })
      setCart({});setTasteNote('');setOpenTicketId(created.id)
      const synced=await syncLive()
      setOrderPage(1)
      setCartDrawerOpen(false)
      setTab('kitchen')
      if(!synced){setSyncNote('已保存订单，后厨列表暂未同步，请刷新核对');return}
      setSyncNote('')
      pushToast(`后厨已出票：${created.order_no.slice(-8)} · ¥${created.total_yuan.toFixed(2)}`)
    } catch (e) {
      if (e.status === 409) {
        setSyncNote(`下单拦截（409）：${e.message}`)
        return
      }
      setSyncNote('未确认下单，请先核对后厨记录：'+e.message)
    } finally { placing.current=false;setPlacing(false) }
  }

  const soldOutCount = menu.filter((m) => m.sold_out).length
  const cartLines = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([code, qty]) => {
        const it = menu.find((m) => m.code === code)
        if (!it || it.sold_out) return null
        return {
          ...it,
          qty,
          line_cents: it.price_cents * qty,
        }
      })
      .filter(Boolean)
  }, [cart, menu])

  const cartQtyTotal = cartLines.reduce((sum, l) => sum + l.qty, 0)
  const cartCents = cartLines.reduce((sum, l) => sum + l.line_cents, 0)

  const filteredDishes = useMemo(() => {
    if (activeCat === '全部') return menu
    return menu.filter((m) => m.category === activeCat)
  }, [menu, activeCat])

  const statusLabels = { pending: '待接单', processing: '制作中', completed: '已出餐' }

  const sortedOrders = useMemo(
    () => stableSort(orders, orderSort, (k) => ORDER_COLS[k]),
    [orders, orderSort],
  )
  const totalOrderPages = Math.max(1, Math.ceil(sortedOrders.length / ORDER_PAGE_SIZE))
  const safeOrderPage = Math.min(orderPage, totalOrderPages)
  const pagedOrders = useMemo(
    () => sortedOrders.slice((safeOrderPage - 1) * ORDER_PAGE_SIZE, safeOrderPage * ORDER_PAGE_SIZE),
    [sortedOrders, safeOrderPage],
  )

  const sortedMenu = useMemo(
    () => stableSort(menu, menuSort, (k) => MENU_COLS[k]),
    [menu, menuSort],
  )

  function handleOrderSort(key) {
    setOrderSort((prev) => cycleSort(prev, key))
    setOrderPage(1)
  }

  function handleMenuSort(key) {
    setMenuSort((prev) => cycleSort(prev, key))
  }

  const userName = authUser?.displayName || authUser?.username || ''

  return (
    <div className={`txj17-desk ${standalone ? 'is-standalone' : 'is-compact'}`}>
      <div className="txj17-fly-layer" ref={flyLayerRef} aria-hidden="true" />

      {standalone ? (
        <header className="txj17-hero-bar">
          <div className="txj17-hero-brand">
            <div className="txj17-store-thumb">
              <img src="/photos/txj-storefront.webp" alt="陶仙居黎黄陂路店招" width={60} height={34} />
              <span className="txj17-ai-micro">AI辅助示意</span>
            </div>
            <div className="txj17-brand-copy">
              <div className="txj17-brand-row">
                <KubaiIcon name="store" size={15} tone="coral" />
                <strong>陶仙居 · 黎黄陂路店</strong>
                <span className={`txj17-live-dot ${onlineBase === null ? 'is-local' : ''}`}>
                  {onlineBase === null ? '等待门店同步' : '后厨实时连线'}
                </span>
              </div>
              <div className="txj17-brand-kpis">
                <span>在售 <b>{menu.length - soldOutCount}</b>/{menu.length}</span>
                <span>·</span>
                <span>待接单 <b className="is-brand">{pendingCount}</b></span>
                <span>·</span>
                <span>招牌面 <b>¥{(menu.find((x) => x.code === 'TXJ-01')?.price_yuan ?? 18).toFixed(2)}</b></span>
              </div>
            </div>
          </div>

          <div className="txj17-tabs" role="tablist" aria-label="扫码点单模式切换">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'order'}
              className={`txj17-tab ${tab === 'order' ? 'is-active' : ''}`}
              onClick={() => setTab('order')}
            >
              <KubaiIcon name="shopping-cart-plus" size={14} tone="coral" />
              <span>堂食点单</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'kitchen'}
              className={`txj17-tab ${tab === 'kitchen' ? 'is-active' : ''}`}
              onClick={() => setTab('kitchen')}
            >
              <KubaiIcon name="flame" size={14} tone="amber" />
              <span>后厨接单 ({pendingCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'menu'}
              className={`txj17-tab ${tab === 'menu' ? 'is-active' : ''}`}
              onClick={() => setTab('menu')}
            >
              <KubaiIcon name="shopping-bag" size={14} tone="emerald" />
              <span>改价与桌贴</span>
            </button>
          </div>

          <button
            type="button"
            className={`txj17-auth-btn ${authUser ? 'is-authed' : ''}`}
            onClick={() => onOpenAuth?.()}
          >
            <KubaiIcon name={authUser ? 'circle-check' : 'award'} size={13} tone={authUser ? 'emerald' : 'coral'} />
            <span>{authUser ? `${userName} · 会员已同步` : '登录 / 同步会员'}</span>
          </button>
        </header>
      ) : (
        <div className="txj17-topbar">
          <div className="txj17-tabs" role="tablist" aria-label="扫码点单右栏视图">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'order'}
              className={`txj17-tab ${tab === 'order' ? 'is-active' : ''}`}
              onClick={() => setTab('order')}
            >
              <KubaiIcon name="shopping-cart-plus" size={13} tone="coral" />
              <span>点单快选</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'kitchen'}
              className={`txj17-tab ${tab === 'kitchen' ? 'is-active' : ''}`}
              onClick={() => setTab('kitchen')}
            >
              <KubaiIcon name="flame" size={13} tone="amber" />
              <span>后厨 ({pendingCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'menu'}
              className={`txj17-tab ${tab === 'menu' ? 'is-active' : ''}`}
              onClick={() => setTab('menu')}
            >
              <KubaiIcon name="shopping-bag" size={13} tone="emerald" />
              <span>在售改价 ({menu.length - soldOutCount}/{menu.length})</span>
            </button>
          </div>
          <span className="stretch" />
          <span className="txj17-mini-stat">
            招牌 ¥{(menu.find((x) => x.code === 'TXJ-01')?.price_yuan ?? 18).toFixed(0)}
          </span>
        </div>
      )}

      {syncNote && (
        <div className="txj17-patch-banner" role="status" data-patch-key="reasonSummary mode">
          <span>{syncNote}</span>
          <button type="button" className="txj17-btn-ghost" onClick={() => setSyncNote('')}>
            收起
          </button>
        </div>
      )}

      <div className="txj17-body">
        {tab === 'order' && (
          <>
            {/* 桌台账单与快捷直点卡（融合右栏首屏核心 1：当前对话同步点单/桌台账单卡） */}
            <section
              className="txj17-bill-card"
              data-patch-key="bundleItems tableNo tasteNote reasonSummary mode"
            >
              <div className="txj17-bill-row">
                <div className="txj17-table-chips" role="group" aria-label="桌台与就餐方式">
                  {['A01', 'A03', 'A05', 'A08'].map((t) => {
                    const active = diningMode === 'dine_in' && tablePick === t
                    return (
                      <button
                        key={t}
                        type="button"
                        className={`txj17-chip ${active ? 'is-on' : ''}`}
                        onClick={() => {
                          setDiningMode('dine_in')
                          setTablePick(t)
                        }}
                      >
                        {t}桌
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    className={`txj17-chip ${diningMode === 'takeout' ? 'is-on' : ''}`}
                    onClick={() => setDiningMode('takeout')}
                  >
                    打包
                  </button>
                </div>

                <div className="txj17-bundle-chips" role="group" aria-label="一键快捷配餐">
                  {QUICK_BUNDLES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="txj17-bundle-btn"
                      onClick={(e) => applyQuickBundle(b, e)}
                    >
                      <KubaiIcon name="sparkles" size={12} tone="coral" />
                      <span>{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="txj17-bill-summary">
                <div className="txj17-bill-lines">
                  <span className="txj17-bill-seat">
                    {diningMode === 'takeout' ? '打包外带' : `${tablePick}桌账单`}
                  </span>
                  <span className="txj17-bill-items">
                    {cartLines.length > 0
                      ? cartLines.map((l) => `${l.title}×${l.qty}`).join(' · ')
                      : '暂未点选菜品，点击下方 + 立即入单'}
                  </span>
                </div>
                <div className="txj17-taste-chips" role="group" aria-label="口味偏好直选">
                  {TASTE_PRESETS.map((tp) => (
                    <button
                      key={tp}
                      type="button"
                      className={`txj17-taste-pill ${tasteNote === tp ? 'is-on' : ''}`}
                      onClick={() => setTasteNote(tp)}
                    >
                      {tp}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 独立产品页专属：分类导航栏 */}
            {standalone && (
              <nav className="txj17-cat-nav" aria-label="菜品分类">
                {CATEGORIES.map((cat) => {
                  const count =
                    cat === '全部' ? menu.length : menu.filter((m) => m.category === cat).length
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`txj17-cat-tab ${activeCat === cat ? 'is-on' : ''}`}
                      onClick={() => setActiveCat(cat)}
                    >
                      <span>{cat}</span>
                      <small>{count}</small>
                    </button>
                  )
                })}
              </nav>
            )}

            {/* 菜品网格（standalone: 实景大图卡 / compact: 高密度图文快选，均严格 Δheight === 0px） */}
            <div
              className={standalone ? 'txj17-photo-grid' : 'txj17-compact-list'}
              data-patch-key="targetCode soldOut newPriceYuan"
            >
              {(standalone ? filteredDishes : menu).map((it) => {
                const photo = DISH_PHOTOS[it.code] || DISH_PHOTOS['TXJ-01']
                const qty = cart[it.code] || 0
                const isPulse = pulsingCode === it.code
                return standalone ? (
                  <article
                    key={it.code}
                    className={`txj17-card ${it.sold_out ? 'is-soldout' : ''} ${qty > 0 ? 'is-in-cart' : ''} ${isPulse ? 'is-pulsing' : ''}`}
                  >
                    <div className="txj17-card-media">
                      <img src={photo.src} alt={it.title} loading="lazy" />
                      {photo.ai && <span className="txj17-ai-tag">AI辅助示意</span>}
                      <span className={`txj17-card-taste ${it.spicy === 0 ? 'emerald' : 'coral'}`}>
                        {it.spicy === 0 ? '不辣 · 适老' : '微辣现炒'}
                      </span>
                      {it.sold_out && <span className="txj17-soldout-mask">今日已售罄</span>}
                    </div>
                    <div className="txj17-card-body">
                      <div className="txj17-card-title-row">
                        <strong className="txj17-card-title">{it.title}</strong>
                        <small className="txj17-code-sub">{it.code}</small>
                      </div>
                      <p className="txj17-card-sub" title={it.subtitle}>
                        {it.subtitle}
                      </p>
                      <div className="txj17-card-foot">
                        <span className="txj17-card-price">
                          <small>¥</small>
                          <b>{Number(it.price_yuan).toFixed(0)}</b>
                        </span>
                        <div className="txj17-qty-slot">
                          {it.sold_out ? (
                            <span className="txj17-sold-pill">已售罄</span>
                          ) : qty > 0 ? (
                            <div className="txj17-qty-box">
                              <button
                                type="button"
                                className="txj17-qty-btn"
                                aria-label={`减少${it.title}`}
                                onClick={(e) => adjustDishQty(it, -1, e)}
                              >
                                −
                              </button>
                              <span className="txj17-qty-num">{qty}</span>
                              <button
                                type="button"
                                className="txj17-qty-btn is-plus"
                                aria-label={`增加${it.title}`}
                                onClick={(e) => adjustDishQty(it, 1, e)}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="txj17-add-btn"
                              aria-label={`加入${it.title}`}
                              onClick={(e) => adjustDishQty(it, 1, e)}
                            >
                              <span>+ 加购</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div
                    key={it.code}
                    className={`txj17-compact-row ${it.sold_out ? 'is-soldout' : ''} ${qty > 0 ? 'is-in-cart' : ''} ${isPulse ? 'is-pulsing' : ''}`}
                  >
                    <div className="txj17-dish-photo-wrap">
                      <img src={photo.src} alt={it.title} width={48} height={48} />
                      {photo.ai && <span className="txj17-ai-tag">AI示意</span>}
                    </div>
                    <div className="txj17-compact-main">
                      <div className="txj17-compact-head">
                        <strong className="txj17-compact-title">{it.title}</strong>
                        <span className={`txj17-tag ${it.spicy === 0 ? 'emerald' : 'coral'}`}>
                          {it.spicy === 0 ? '不辣' : '微辣'}
                        </span>
                      </div>
                      <div className="txj17-compact-sub" title={it.subtitle}>
                        {it.subtitle}
                      </div>
                    </div>
                    <div className="txj17-compact-price">¥{Number(it.price_yuan).toFixed(0)}</div>
                    <div className="txj17-qty-slot">
                      {it.sold_out ? (
                        <span className="txj17-sold-pill">售罄</span>
                      ) : qty > 0 ? (
                        <div className="txj17-qty-box">
                          <button
                            type="button"
                            className="txj17-qty-btn"
                            aria-label={`减少${it.title}`}
                            onClick={(e) => adjustDishQty(it, -1, e)}
                          >
                            −
                          </button>
                          <span className="txj17-qty-num">{qty}</span>
                          <button
                            type="button"
                            className="txj17-qty-btn is-plus"
                            aria-label={`增加${it.title}`}
                            onClick={(e) => adjustDishQty(it, 1, e)}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="txj17-qty-btn is-plus"
                          aria-label={`加入${it.title}`}
                          onClick={(e) => adjustDishQty(it, 1, e)}
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {tab === 'kitchen' && (
          <>
            <div className="txj17-section-head">
              <span>后厨接单队列（{orders.length} 单 · 待接 {pendingCount}）</span>
              <button
                type="button"
                className="txj17-btn-line"
                style={{ height: 24, padding: '0 8px', fontSize: 11.5 }}
                onClick={() => {
                  syncLive()
                  pushToast('已同步后厨队列')
                }}
              >
                <KubaiIcon name="rotate-ccw" size={12} tone="neutral" />
                <span>同步</span>
              </button>
            </div>

            <div className="txj17-table-wrap">
              <table className="txj17-matrix txj17-order-table">
                <thead>
                  <tr>
                    <SortTh label="单号" colKey="order_no" sort={orderSort} onSort={handleOrderSort} />
                    <SortTh label="桌号" colKey="table_no" sort={orderSort} onSort={handleOrderSort} />
                    <SortTh label="菜品与口味" colKey="lines" sort={orderSort} onSort={handleOrderSort} />
                    <SortTh label="时间" colKey="created_at" sort={orderSort} onSort={handleOrderSort} />
                    <SortTh label="实付(元)" colKey="total_cents" sort={orderSort} onSort={handleOrderSort} align="right" />
                    <SortTh label="状态与操作" colKey="status" sort={orderSort} onSort={handleOrderSort} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {pagedOrders.map((o) => {
                    const timeStr = String(o.created_at || '').includes('T')
                      ? String(o.created_at).slice(11, 19)
                      : o.created_at || '--'
                    return (
                      <React.Fragment key={o.id}>
                        <tr className={o.status === 'pending' ? 'is-pending-row' : ''}>
                          <td>
                            <strong className="txj17-mono">{o.order_no.slice(-8)}</strong>
                          </td>
                          <td>
                            <span>{o.dining_mode === 'takeout' ? '打包' : o.table_no}</span>
                          </td>
                          <td className="txj17-wrap-cell">
                            <div className="txj17-order-lines">
                              {(o.lines || []).map((l) => `${l.title} ×${l.qty}`).join('、')}
                              {o.taste_note ? (
                                <small className="txj17-note-inline"> · {o.taste_note}</small>
                              ) : null}
                            </div>
                          </td>
                          <td className="txj17-mono">{timeStr}</td>
                          <td className="num">
                            <strong>¥{Number(o.total_yuan).toFixed(2)}</strong>
                          </td>
                          <td className="num">
                            <div className="txj17-row-actions">
                              <span className={`txj17-pill ${o.status}`}>
                                {statusLabels[o.status] || o.status}
                              </span>
                              {o.status === 'pending' && (
                                <button
                                  type="button"
                                  className="txj17-btn-brand"
                                  style={{ height: 25, padding: '0 8px', fontSize: 11.5 }}
                                  onClick={() => handleOrderStatus(o, 'processing')}
                                >
                                  <KubaiIcon name="flame" size={12} tone="coral" />
                                  <span>接单</span>
                                </button>
                              )}
                              {o.status !== 'completed' && (
                                <button
                                  type="button"
                                  className="txj17-btn-line"
                                  style={{ height: 25, padding: '0 8px', fontSize: 11.5 }}
                                  onClick={() => handleOrderStatus(o, 'completed')}
                                >
                                  出餐
                                </button>
                              )}
                              <button
                                type="button"
                                className="txj17-btn-line"
                                style={{ height: 25, padding: '0 7px', fontSize: 11.5 }}
                                onClick={() => setOpenTicketId(openTicketId === o.id ? null : o.id)}
                              >
                                {openTicketId === o.id ? '收起' : '小票'}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {openTicketId === o.id && o.kitchen_ticket && (
                          <tr className="txj17-ticket-tr">
                            <td colSpan={6}>
                              <pre className="txj17-ticket">{o.kitchen_ticket}</pre>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {totalOrderPages > 1 && (
              <div className="txj17-pager">
                <span>
                  共 {sortedOrders.length} 单 · 第 {safeOrderPage}/{totalOrderPages} 页
                </span>
                <div style={{ display: 'inline-flex', gap: 6 }}>
                  <button
                    type="button"
                    className="txj17-btn-line"
                    style={{ height: 25, padding: '0 8px', fontSize: 11.5 }}
                    disabled={safeOrderPage <= 1}
                    onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                  >
                    上一页
                  </button>
                  <button
                    type="button"
                    className="txj17-btn-line"
                    style={{ height: 25, padding: '0 8px', fontSize: 11.5 }}
                    disabled={safeOrderPage >= totalOrderPages}
                    onClick={() => setOrderPage((p) => Math.min(totalOrderPages, p + 1))}
                  >
                    下一页
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'menu' && (
          <>
            <div className="txj17-section-head">
              <span>在售菜单与售罄改价（{menu.length - soldOutCount} 在售 / {soldOutCount} 售罄）</span>
              <span>点击即时生效</span>
            </div>
            <div className="txj17-table-wrap">
              <table className="txj17-matrix" data-patch-key="targetCode soldOut newPriceYuan">
                <thead>
                  <tr>
                    <SortTh label="菜品与编码" colKey="code" sort={menuSort} onSort={handleMenuSort} />
                    <SortTh label="分类" colKey="category" sort={menuSort} onSort={handleMenuSort} />
                    <SortTh label="口味" colKey="spicy" sort={menuSort} onSort={handleMenuSort} />
                    <SortTh label="单价(元)" colKey="price_cents" sort={menuSort} onSort={handleMenuSort} align="right" />
                    <SortTh label="售罄开关" colKey="sold_out" sort={menuSort} onSort={handleMenuSort} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {sortedMenu.map((it) => {
                    const photo = DISH_PHOTOS[it.code] || DISH_PHOTOS['TXJ-01']
                    const catTone = CATEGORY_TONE[it.category] || 'neutral'
                    return (
                      <tr key={it.code} className={pulsingCode === it.code ? 'is-pulsing' : ''}>
                        <td>
                          <div className="txj17-dish-cell">
                            <div className="txj17-dish-photo-wrap">
                              <img src={photo.src} alt={it.title} width={44} height={44} />
                              {photo.ai && <span className="txj17-ai-tag">AI示意</span>}
                            </div>
                            <div className="txj17-dish-info">
                              <div>
                                <strong>{it.title}</strong>
                                <small className="txj17-code-sub">{it.code}</small>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`txj17-tag ${catTone}`}>{it.category}</span>
                        </td>
                        <td>
                          <span className={`txj17-tag ${it.spicy === 0 ? 'emerald' : 'coral'}`}>
                            {it.spicy === 0 ? '不辣 · 适老' : '微辣现炒'}
                          </span>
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
            </div>

            {standalone && (
              <div className="txj17-qr-pane">
                <div className="txj17-qr-box">
                  {qrUrl ? (
                    <img src={qrUrl} alt={`陶仙居 ${tablePick} 桌二维码`} />
                  ) : (
                    <div className="txj17-qr-wait">二维码就绪中</div>
                  )}
                  <strong>{tablePick} 桌贴码</strong>
                </div>
                <div className="txj17-qr-meta">
                  <strong>堂食扫码直达（长辈大字版）</strong>
                  <code className="txj17-url-code">{mobileTargetUrl}</code>
                  <div className="txj17-host-row">
                    <input
                      className="txj17-host-input"
                      aria-label="局域网主机或IP"
                      value={qrHost}
                      onChange={(e) => setQrHost(e.target.value)}
                      placeholder="192.168.x.x"
                    />
                    <button
                      type="button"
                      className="txj17-btn-line"
                      onClick={() => setQrHost(currentHost())}
                    >
                      重置IP
                    </button>
                    <a
                      className="txj17-btn-line"
                      href={mobileTargetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>打开长辈版 ↗</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 购物车明细上拉层（仅在点击底部购物车时展开，零冗余遮挡） */}
      {tab === 'order' && cartDrawerOpen && cartLines.length > 0 && (
        <div className="txj17-cart-drawer" role="region" aria-label="已选菜品明细">
          <div className="txj17-drawer-head">
            <strong>
              {diningMode === 'takeout' ? '打包外带清单' : `${tablePick}桌已选（${cartQtyTotal} 份）`}
            </strong>
            <div style={{ display: 'inline-flex', gap: 8 }}>
              <button
                type="button"
                className="txj17-btn-ghost"
                onClick={() => {
                  setCart({})
                  setCartDrawerOpen(false)
                }}
              >
                清空已选
              </button>
              <button
                type="button"
                className="txj17-btn-ghost"
                onClick={() => setCartDrawerOpen(false)}
              >
                收起
              </button>
            </div>
          </div>
          <div className="txj17-drawer-list">
            {cartLines.map((line) => (
              <div key={line.code} className="txj17-drawer-row">
                <span className="txj17-drawer-title">{line.title}</span>
                <span className="txj17-drawer-sub">¥{(line.line_cents / 100).toFixed(2)}</span>
                <div className="txj17-qty-box">
                  <button
                    type="button"
                    className="txj17-qty-btn"
                    onClick={(e) => adjustDishQty(line, -1, e)}
                  >
                    −
                  </button>
                  <span className="txj17-qty-num">{line.qty}</span>
                  <button
                    type="button"
                    className="txj17-qty-btn is-plus"
                    onClick={(e) => adjustDishQty(line, 1, e)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 底部单结算条（融合右栏与独立产品页共享锚点，接收抛物线落袋微弹） */}
      {tab === 'order' && (
        <footer className={`txj17-dock ${standalone ? 'is-standalone' : ''}`}>
          <button
            type="button"
            className="txj17-cart-trigger"
            onClick={() => cartLines.length > 0 && setCartDrawerOpen((v) => !v)}
            aria-expanded={cartDrawerOpen}
          >
            <span
              ref={cartAnchorRef}
              className={`txj17-cart-icon ${cartBump ? 'is-bump' : ''} ${cartQtyTotal > 0 ? 'has-items' : ''}`}
            >
              <KubaiIcon name="shopping-bag" size={16} tone={cartQtyTotal > 0 ? 'coral' : 'neutral'} />
              {cartQtyTotal > 0 && <em className="txj17-cart-badge">{cartQtyTotal}</em>}
            </span>
            <span className="txj17-dock-price">
              <strong className="txj17-dock-total">¥{(cartCents / 100).toFixed(2)}</strong>
              <small className="txj17-dock-note">
                {diningMode === 'takeout' ? '打包' : `${tablePick}桌`}{tasteNote ? ' · '+tasteNote : ''}
              </small>
            </span>
          </button>

          <div className="txj17-dock-actions">
            {cartQtyTotal > 0 && (
              <button
                type="button"
                className="txj17-btn-ghost"
                onClick={() => {
                  setCart({})
                  setCartDrawerOpen(false)
                }}
              >
                清空
              </button>
            )}
            <button
              type="button"
              className="txj17-submit-order"
              disabled={isPlacing || cartQtyTotal === 0}
              onClick={handlePlaceOrder}
            >
              <span>立即下单出票</span>
            </button>
          </div>
        </footer>
      )}

      {toast && (
        <div className="txj17-toast" role="status" aria-live="polite">
          <KubaiIcon name="circle-check" size={14} tone="emerald" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
