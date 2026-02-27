/**
 * 昼夜氛围：根据时间调整灯光与背景
 * - 凌晨 3 点：灯光更暖，背景更深
 * - 清晨 6 点：加入晨曦蓝调
 */

import { computed } from 'vue'

export type AmbientPhase = 'night' | 'dawn' | 'day' | 'evening'

export function useAmbient() {
  const phase = computed<AmbientPhase>(() => {
    const h = new Date().getHours()
    if (h >= 5 && h < 7) return 'dawn'
    if (h >= 7 && h < 18) return 'day'
    if (h >= 18 && h < 22) return 'evening'
    return 'night'
  })

  const is3am = computed(() => {
    const h = new Date().getHours()
    return h >= 2 && h < 5
  })

  const isDawn = computed(() => phase.value === 'dawn')

  const ambientClass = computed(() => {
    if (is3am.value) return 'ambient--deep-warm'
    if (isDawn.value) return 'ambient--dawn-blue'
    return ''
  })

  const cssVars = computed(() => {
    if (is3am.value) {
      return {
        '--ambient-bg-deep': '#0a0812',
        '--ambient-bg-mid': '#110e1a',
        '--ambient-bg-light': '#141020',
        '--ambient-accent-tint': 'rgba(240, 200, 120, 0.9)',
        '--ambient-warmth': 1.15
      }
    }
    if (isDawn.value) {
      return {
        '--ambient-bg-deep': '#0d0e1a',
        '--ambient-bg-mid': '#12152a',
        '--ambient-bg-light': '#161a2e',
        '--ambient-accent-tint': 'rgba(180, 200, 235, 0.4)',
        '--ambient-warmth': 0.9
      }
    }
    return {}
  })

  return { phase, is3am, isDawn, ambientClass, cssVars }
}
