export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function addDaysISO(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

export function addDaysToISODate(dateStr, offset) {
  const date = new Date(dateStr + 'T00:00:00')
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

export function formatDateDisplay(dateStr) {
  const date = new Date(dateStr + 'T00:00:00')
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${month}月${day}日 ${weekdays[date.getDay()]}`
}
