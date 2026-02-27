/**
 * 成就可视化：将专注时长转化为具象、温暖的比喻
 */

export function getAchievementMetaphor(seconds: number): string {
  if (seconds < 60) return '刚点起一盏小灯 ✨'
  const hours = seconds / 3600
  const km = Math.round(hours * 2.5)  // 约 1 小时专注 ≈ 萤火虫飞行 2.5 公里
  if (km < 1) return '这些光能足够让萤火虫飞越一间自习室'
  if (km < 5) return `这些光能足够让萤火虫飞行 ${km} 公里`
  if (km < 20) return `这些光能足够让萤火虫飞行 ${km} 公里，穿越半座城`
  if (km < 50) return `这些光能足够让萤火虫飞行 ${km} 公里，照亮一整条夜路`
  return `这些光能足够让萤火虫飞行 ${km} 公里，从深夜飞到天亮`
}

export function getTodayFocusSeconds(lampLog: Record<string, number>): number {
  const today = new Date().toISOString().slice(0, 10)
  return lampLog[today] ?? 0
}
