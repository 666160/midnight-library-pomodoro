import { defineStore } from 'pinia'
import { toRef } from 'vue'
import { useTimer } from '../composables/useTimer'
import { useWhiteNoise } from '../composables/useWhiteNoise'
import { useFlipMode } from '../composables/useFlipMode'
import { useLibraryStore } from './library'
import { useUserStore } from './user'
import { useTodosStore } from './todos'
import { watch } from 'vue'

export const useTimerStore = defineStore('timer', () => {
  const library = useLibraryStore()
  const user = useUserStore()
  const todos = useTodosStore()

  const timer = useTimer({
    workDuration: (user.workDurationMinutes ?? 25) * 60,
    breakDuration: (user.breakDurationMinutes ?? 5) * 60,
    strictModeSeconds: 5,
    strictModeDisabled: user.flipModeEnabled  // 翻转模式接管防作弊
  })

  useWhiteNoise(timer.isRunning, toRef(user, 'whiteNoiseScene'))

  const flipMode = useFlipMode(toRef(user, 'flipModeEnabled'), {
    onWarning: () => {},
    onFail: () => timer.forceFail()
  })

  // 计时开始 -> 占座、记录待办基准、启动翻转检测；计时结束/中断 -> 离座、停止翻转检测
  watch(timer.isRunning, (running) => {
    if (running) {
      todos.onSessionStart()
      const idx = library.userSeatIndex ?? Math.floor(Math.random() * library.TOTAL_SEATS)
      library.occupySeat(idx, library.userStatus)
      if (timer.mode.value === 'work') flipMode.startCheck()
    } else {
      library.leaveSeat()
      flipMode.stopCheck()
    }
  })

  return {
    ...timer,
    flipModeWarning: flipMode.isWarning,
    onWorkComplete() {
      const workSeconds = timer.config.workDuration
      const date = new Date().toISOString().slice(0, 10)
      user.addLampLog(date, workSeconds, library.currentZone)
    }
  }
})
