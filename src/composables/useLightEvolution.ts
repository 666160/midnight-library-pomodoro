/**
 * 勋章与灯光进化（融合守灯人体系）
 * - 微火/普通微光: 0~50h
 * - 琥珀暖光: 50~100h
 * - 萤火: 100h+ 暖青色
 * - 星尘光: 200h+ 粒子效果
 * - 守灯人: 连续30天点灯（荣誉叠加以不同视觉效果体现）
 */

export type LightLevel = 'faint' | 'amber' | 'firefly' | 'stardust'

export const LIGHT_LEVELS: { key: LightLevel; name: string; hoursRequired: number }[] = [
  { key: 'faint', name: '微火', hoursRequired: 0 },
  { key: 'amber', name: '琥珀暖光', hoursRequired: 50 },
  { key: 'firefly', name: '萤火', hoursRequired: 100 },
  { key: 'stardust', name: '星尘光', hoursRequired: 200 }
]

export function getLightLevel(totalSeconds: number): LightLevel {
  const hours = totalSeconds / 3600
  if (hours >= 200) return 'stardust'
  if (hours >= 100) return 'firefly'
  if (hours >= 50) return 'amber'
  return 'faint'
}

export function getLightLevelName(level: LightLevel): string {
  return LIGHT_LEVELS.find(l => l.key === level)?.name ?? '微火'
}

export function getNextLevel(current: LightLevel): typeof LIGHT_LEVELS[0] | null {
  const idx = LIGHT_LEVELS.findIndex(l => l.key === current)
  return LIGHT_LEVELS[idx + 1] ?? null
}

export function getProgressToNext(totalSeconds: number): {
  currentHours: number
  needHours: number
  percent: number
  nextLevelName: string
} | null {
  const hours = totalSeconds / 3600
  const next = LIGHT_LEVELS.find(l => l.hoursRequired > hours)
  if (!next) return null
  const prevThreshold = LIGHT_LEVELS.filter(l => l.hoursRequired < next.hoursRequired)
    .sort((a, b) => b.hoursRequired - a.hoursRequired)[0]
  const prev = prevThreshold?.hoursRequired ?? 0
  const current = hours - prev
  const need = next.hoursRequired - prev
  return {
    currentHours: current,
    needHours: need,
    percent: Math.min(100, (current / need) * 100),
    nextLevelName: next.name
  }
}
