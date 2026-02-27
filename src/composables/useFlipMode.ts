/**
 * 翻转模式：防作弊与断灯惩罚
 * 使用设备加速度/姿态检测「拿起手机」
 * - 10 秒拿起 → 闪烁报警
 * - 30 秒拿起 → 自动断灯
 *
 * 浏览器端：DeviceOrientation/DeviceMotion（移动端需授权）
 * 桌面端或无传感器时：降级为页面可见性检测（切走 10s 报警，30s 断灯）
 */

import { ref, onUnmounted } from 'vue'

export interface FlipModeCallbacks {
  onWarning: () => void   // 10 秒拿起，闪烁报警
  onFail: () => void      // 30 秒拿起，断灯惩罚
}

const WARNING_SEC = 10
const FAIL_SEC = 30

function isDeviceOrientationSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
}

/**
 * 检测设备是否「面朝下」放置
 * beta: 前后倾角，face down 时约 ±180，拿起看屏幕时约 0
 */
function isFaceDown(beta: number | null): boolean {
  if (beta == null) return true
  const abs = Math.abs(beta)
  return abs > 100
}

export function useFlipMode(enabled: { value: boolean }, callbacks: FlipModeCallbacks) {
  const isWarning = ref(false)
  let pickedUpSince = 0
  let checkInterval: ReturnType<typeof setInterval> | null = null
  let orientationHandler: ((e: DeviceOrientationEvent) => void) | null = null

  function startCheck() {
    if (!enabled.value) return

    const useOrientation = isDeviceOrientationSupported()
    const state = { faceDown: true }

    if (useOrientation) {
      orientationHandler = (e: DeviceOrientationEvent) => {
        const beta = e.beta
        state.faceDown = isFaceDown(beta)
        if (state.faceDown) {
          pickedUpSince = 0
        } else if (pickedUpSince === 0) {
          pickedUpSince = Date.now()
        }
      }

      const req = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission
      if (typeof req === 'function') {
        req().then(() => {
          window.addEventListener('deviceorientation', orientationHandler!)
        }).catch(() => {
          state.faceDown = !document.hidden
        })
      } else {
        window.addEventListener('deviceorientation', orientationHandler)
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          state.faceDown = false
          if (pickedUpSince === 0) pickedUpSince = Date.now()
        } else {
          state.faceDown = true
          pickedUpSince = 0
        }
      })
    } else {
      document.addEventListener('visibilitychange', () => {
        state.faceDown = !document.hidden
        if (state.faceDown) pickedUpSince = 0
        else if (pickedUpSince === 0) pickedUpSince = Date.now()
      })
      state.faceDown = !document.hidden
      if (!state.faceDown) pickedUpSince = Date.now()
    }

    checkInterval = setInterval(() => {
      if (!enabled.value) return
      if (state.faceDown) {
        pickedUpSince = 0
        isWarning.value = false
        return
      }
      if (pickedUpSince === 0) return
      const elapsed = (Date.now() - pickedUpSince) / 1000
      if (elapsed >= FAIL_SEC) {
        stopCheck()
        callbacks.onFail()
      } else if (elapsed >= WARNING_SEC) {
        isWarning.value = true
        callbacks.onWarning()
      }
    }, 500)
  }

  function stopCheck() {
    if (checkInterval) {
      clearInterval(checkInterval)
      checkInterval = null
    }
    if (orientationHandler) {
      window.removeEventListener('deviceorientation', orientationHandler)
      orientationHandler = null
    }
    pickedUpSince = 0
    isWarning.value = false
  }

  onUnmounted(stopCheck)

  return { isWarning, startCheck, stopCheck }
}
