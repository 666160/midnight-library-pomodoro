/**
 * 守灯人荣誉与等级系统
 * - 微火: 初始状态
 * - 萤火: 累计 100 小时，解锁暖青色灯光
 * - 守灯人: 连续 30 天点灯
 */

export type HonorLevel = 'micro' | 'firefly' | 'keeper'

export const HONOR_LEVELS: { key: HonorLevel; name: string; desc: string }[] = [
  { key: 'micro', name: '微火', desc: '初始状态' },
  { key: 'firefly', name: '萤火', desc: '累计 100 小时' },
  { key: 'keeper', name: '守灯人', desc: '连续 30 天点灯' }
]

export function getHonorLevel(totalSeconds: number, consecutiveDays: number): HonorLevel {
  const hours = totalSeconds / 3600
  if (consecutiveDays >= 30) return 'keeper'
  if (hours >= 100) return 'firefly'
  return 'micro'
}

export function getConsecutiveDays(lampLog: Record<string, number>): number {
  const dates = Object.keys(lampLog)
    .filter(d => (lampLog[d] ?? 0) > 0)
    .sort()
    .reverse()
  if (dates.length === 0) return 0

  const today = new Date().toISOString().slice(0, 10)
  if (!dates.includes(today)) return 0

  let count = 0
  let check = new Date(today + 'T12:00:00')
  const oneDay = 86400000

  for (let i = 0; i < 365; i++) {
    const str = check.toISOString().slice(0, 10)
    if ((lampLog[str] ?? 0) > 0) {
      count++
    } else {
      break
    }
    check = new Date(check.getTime() - oneDay)
  }
  return count
}
