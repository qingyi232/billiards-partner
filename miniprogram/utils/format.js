/**
 * 格式化工具
 */

const POOL_TYPES = ['不限', '中式八球', '九球', '斯诺克', '美式', '其他']
const POOL_LEVELS = ['不限', '入门', '初级', '中级', '高级', '专业']
const FEE_TYPES = ['面议', 'AA制', '我请客', '对方请客']
const ONLINE_STATUS = ['离线', '在线', '约球中']

function poolType(val) {
  return POOL_TYPES[val] || '不限'
}

function poolLevel(val) {
  return POOL_LEVELS[val] || '不限'
}

function feeType(val) {
  return FEE_TYPES[val] || '面议'
}

function onlineStatus(val) {
  return ONLINE_STATUS[val] || '离线'
}

function relativeTime(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return '刚刚'
  if (diff < hour) return Math.floor(diff / minute) + '分钟前'
  if (diff < day) return Math.floor(diff / hour) + '小时前'
  if (diff < 7 * day) return Math.floor(diff / day) + '天前'

  const y = date.getFullYear()
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const d = date.getDate().toString().padStart(2, '0')
  return y === now.getFullYear() ? `${m}-${d}` : `${y}-${m}-${d}`
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  const hour = d.getHours().toString().padStart(2, '0')
  const min = d.getMinutes().toString().padStart(2, '0')
  return `${month}-${day} ${hour}:${min}`
}

function formatFullDate(dateStr) {
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  const hour = d.getHours().toString().padStart(2, '0')
  const min = d.getMinutes().toString().padStart(2, '0')
  return `${y}-${month}-${day} ${hour}:${min}`
}

function weekDay(dateStr) {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return days[new Date(dateStr).getDay()]
}

function playTimeDisplay(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const targetStart = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const diffDays = Math.round((targetStart - todayStart) / (24 * 60 * 60 * 1000))

  const time = d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0')

  if (diffDays === 0) return `今天 ${time}`
  if (diffDays === 1) return `明天 ${time}`
  if (diffDays === 2) return `后天 ${time}`
  if (diffDays > 0 && diffDays <= 7) return `${weekDay(dateStr)} ${time}`
  return formatDate(dateStr)
}

module.exports = {
  POOL_TYPES,
  POOL_LEVELS,
  FEE_TYPES,
  ONLINE_STATUS,
  poolType,
  poolLevel,
  feeType,
  onlineStatus,
  relativeTime,
  formatDate,
  formatFullDate,
  weekDay,
  playTimeDisplay
}
