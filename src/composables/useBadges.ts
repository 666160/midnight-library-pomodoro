/**
 * 勋章体系
 * - 跨区先锋: 频繁在学生和职场区穿梭
 * - 深夜诗人: 留言被点赞过百
 * - 早起鸟: 清晨 4-6 点完成过番茄
 * - 夜猫子: 凌晨 0-5 点或 23-24 点完成过番茄
 */

export type BadgeId = 'cross_zone' | 'night_poet' | 'early_bird' | 'night_owl'

export interface Badge {
  id: BadgeId
  name: string
  desc: string
  unlocked: boolean
}

export function getEarlyBirdBadge(unlocked: boolean): Badge {
  return {
    id: 'early_bird',
    name: '早起鸟',
    desc: '清晨 4-6 点完成过番茄',
    unlocked
  }
}

export function getNightOwlBadge(unlocked: boolean): Badge {
  return {
    id: 'night_owl',
    name: '夜猫子',
    desc: '凌晨或深夜完成过番茄',
    unlocked
  }
}

export function getCrossZonePioneerBadge(
  studentSeconds: number,
  proSeconds: number,
  zoneSwitchCount: number
): Badge {
  const total = studentSeconds + proSeconds
  const minEach = Math.min(studentSeconds, proSeconds)
  const unlocked = total >= 3600 && minEach >= 600 && zoneSwitchCount >= 5
  return {
    id: 'cross_zone',
    name: '跨区先锋',
    desc: '频繁在学生和职场区穿梭',
    unlocked
  }
}

export function getNightPoetBadge(totalLikesOnMyMessages: number): Badge {
  return {
    id: 'night_poet',
    name: '深夜诗人',
    desc: '留言被点赞过百',
    unlocked: totalLikesOnMyMessages >= 100
  }
}
