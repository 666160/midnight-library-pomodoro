import { ref, computed, onUnmounted } from 'vue'

export type TimerMode = 'work' | 'break'

export interface TimerConfig {
  workDuration: number  // 秒
  breakDuration: number
  strictModeSeconds: number  // 离开超过 N 秒视为专注失败
  strictModeDisabled?: boolean  // 由翻转模式等接管时禁用
}

const DEFAULT_CONFIG: TimerConfig = {
  workDuration: 25 * 60,
  breakDuration: 5 * 60,
  strictModeSeconds: 5
}

export function useTimer(config: Partial<TimerConfig> = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...config }

  const remainingSeconds = ref(cfg.workDuration)
  const isRunning = ref(false)
  const mode = ref<TimerMode>('work')
  const isStrictViolation = ref(false)
  const completedCount = ref(0)

  // 严格模式：记录最后可见时间
  let lastVisibleAt = Date.now()
  let visibilityCheckInterval: ReturnType<typeof setInterval> | null = null

  const formattedTime = computed(() => {
    const m = Math.floor(remainingSeconds.value / 60)
    const s = remainingSeconds.value % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  })

  const progressPercent = computed(() => {
    const total = mode.value === 'work' ? cfg.workDuration : cfg.breakDuration
    return ((total - remainingSeconds.value) / total) * 100
  })

  let tickInterval: ReturnType<typeof setInterval> | null = null

  function start() {
    if (isRunning.value) return
    isStrictViolation.value = false
    isRunning.value = true
    lastVisibleAt = Date.now()

    // 严格模式：周期性检查可见性（可由翻转模式接管）
    if (!cfg.strictModeDisabled) {
      visibilityCheckInterval = setInterval(() => {
        const hidden = document.hidden
        if (hidden) {
          const elapsed = (Date.now() - lastVisibleAt) / 1000
          if (elapsed >= cfg.strictModeSeconds) {
            forceFail()
          }
        } else {
          lastVisibleAt = Date.now()
        }
      }, 1000)
    }

    tickInterval = setInterval(() => {
      remainingSeconds.value--
      if (remainingSeconds.value <= 0) {
        complete()
      }
    }, 1000)
  }

  function pause() {
    if (!isRunning.value) return
    isRunning.value = false
    if (tickInterval) {
      clearInterval(tickInterval)
      tickInterval = null
    }
    if (visibilityCheckInterval) {
      clearInterval(visibilityCheckInterval)
      visibilityCheckInterval = null
    }
  }

  function forceFail() {
    pause()
    isStrictViolation.value = true
  }

  function complete() {
    pause()
    if (visibilityCheckInterval) {
      clearInterval(visibilityCheckInterval)
      visibilityCheckInterval = null
    }

    if (mode.value === 'work') {
      completedCount.value++
      mode.value = 'break'
      remainingSeconds.value = cfg.breakDuration
    } else {
      mode.value = 'work'
      remainingSeconds.value = cfg.workDuration
    }
  }

  function reset() {
    pause()
    isStrictViolation.value = false
    mode.value = 'work'
    remainingSeconds.value = cfg.workDuration
  }

  function resetToBreak() {
    pause()
    mode.value = 'break'
    remainingSeconds.value = cfg.breakDuration
  }

  // 页面可见性变化时更新 lastVisibleAt
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastVisibleAt = Date.now()
    })
  }

  onUnmounted(() => {
    pause()
    if (visibilityCheckInterval) clearInterval(visibilityCheckInterval)
  })

  return {
    remainingSeconds,
    isRunning,
    mode,
    isStrictViolation,
    completedCount,
    formattedTime,
    progressPercent,
    start,
    pause,
    reset,
    resetToBreak,
    forceFail,
    complete,
    config: cfg
  }
}
