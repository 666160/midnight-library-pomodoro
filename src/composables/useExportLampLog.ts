/**
 * 点灯日志数据导出
 */

export interface LampLogEntry {
  date: string
  seconds: number
}

export function exportLampLogAsJson(lampLog: Record<string, number>) {
  const entries = Object.entries(lampLog)
    .map(([date, seconds]) => ({ date, seconds }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const data = {
    exportAt: new Date().toISOString(),
    totalEntries: entries.length,
    totalSeconds: entries.reduce((s, e) => s + e.seconds, 0),
    lampLog: entries
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lamp-log-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportLampLogAsCsv(lampLog: Record<string, number>) {
  const entries = Object.entries(lampLog)
    .map(([date, seconds]) => ({ date, seconds, minutes: Math.round(seconds / 60) }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const header = '日期,专注秒数,专注分钟数'
  const rows = entries.map(e => `${e.date},${e.seconds},${e.minutes}`)
  const csv = [header, ...rows].join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lamp-log-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
