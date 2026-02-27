import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { WhiteNoiseScene } from '../composables/useWhiteNoise'

export interface LampLogEntry {
  date: string  // YYYY-MM-DD
  seconds: number
}

export interface CoffeeReceived {
  fromNickname: string
  at: string
}

const USER_STORAGE_KEY = 'midnight-library-user'

interface PersistedUser {
  nickname: string
  whiteNoiseScene: WhiteNoiseScene
  flipModeEnabled: boolean
  lampLog: Record<string, number>
  studentZoneSeconds: number
  proZoneSeconds: number
  workDurationMinutes?: number
  breakDurationMinutes?: number
  earlyBirdUnlocked?: boolean
  nightOwlUnlocked?: boolean
}

function loadUser(): PersistedUser {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedUser
      return {
        nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '深夜读者',
        whiteNoiseScene: ['library', 'rain', 'cafe', 'forest'].includes(parsed.whiteNoiseScene) ? parsed.whiteNoiseScene : 'library',
        flipModeEnabled: Boolean(parsed.flipModeEnabled !== false),
        lampLog: parsed.lampLog && typeof parsed.lampLog === 'object' ? parsed.lampLog : {},
        studentZoneSeconds: Number(parsed.studentZoneSeconds) || 0,
        proZoneSeconds: Number(parsed.proZoneSeconds) || 0,
        workDurationMinutes: Math.min(60, Math.max(5, Number(parsed.workDurationMinutes) || 25)),
        breakDurationMinutes: Math.min(30, Math.max(1, Number(parsed.breakDurationMinutes) || 5)),
        earlyBirdUnlocked: Boolean(parsed.earlyBirdUnlocked),
        nightOwlUnlocked: Boolean(parsed.nightOwlUnlocked)
      }
    }
  } catch { /* ignore */ }
  return {
    nickname: '深夜读者',
    whiteNoiseScene: 'library',
    flipModeEnabled: true,
    lampLog: {},
    studentZoneSeconds: 0,
    proZoneSeconds: 0,
    workDurationMinutes: 25,
    breakDurationMinutes: 5,
    earlyBirdUnlocked: false,
    nightOwlUnlocked: false
  }
}

function saveUser(data: PersistedUser) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data))
  } catch { /* ignore */ }
}

const initial = loadUser()

export const useUserStore = defineStore('user', () => {
  const nickname = ref(initial.nickname)
  const whiteNoiseScene = ref<WhiteNoiseScene>(initial.whiteNoiseScene)
  const flipModeEnabled = ref(initial.flipModeEnabled)
  const lampLog = ref<Record<string, number>>({ ...initial.lampLog })
  const studentZoneSeconds = ref(initial.studentZoneSeconds)
  const proZoneSeconds = ref(initial.proZoneSeconds)
  const workDurationMinutes = ref(initial.workDurationMinutes ?? 25)
  const breakDurationMinutes = ref(initial.breakDurationMinutes ?? 5)
  const earlyBirdUnlocked = ref(initial.earlyBirdUnlocked ?? false)
  const nightOwlUnlocked = ref(initial.nightOwlUnlocked ?? false)
  const pendingCoffee = ref<CoffeeReceived | null>(null)
  const todayRanking: Record<string, { nickname: string; seconds: number }[]> = {
    student: [],
    pro: []
  }

  const totalFocusSeconds = computed(
    () => studentZoneSeconds.value + proZoneSeconds.value
  )

  const identityTag = computed(() => {
    const total = totalFocusSeconds.value
    if (total === 0) return '初来乍到'
    const studentRatio = studentZoneSeconds.value / total
    if (studentRatio > 0.7) return '苦行僧'
    if (studentRatio < 0.3) return '先行者'
    return '双栖选手'
  })

  function addLampLog(date: string, seconds: number, zone: 'student' | 'pro') {
    lampLog.value[date] = (lampLog.value[date] || 0) + seconds
    if (zone === 'student') studentZoneSeconds.value += seconds
    else proZoneSeconds.value += seconds
  }

  function setNickname(name: string) {
    nickname.value = name
  }

  function setWhiteNoiseScene(scene: WhiteNoiseScene) {
    whiteNoiseScene.value = scene
  }

  function setFlipModeEnabled(v: boolean) {
    flipModeEnabled.value = v
  }

  function setTimerDuration(work: number, breakMins: number) {
    workDurationMinutes.value = Math.min(60, Math.max(5, work))
    breakDurationMinutes.value = Math.min(30, Math.max(1, breakMins))
  }

  function checkTimeBasedBadges() {
    const h = new Date().getHours()
    if (h >= 4 && h < 6) earlyBirdUnlocked.value = true
    if (h >= 0 && h < 5 || h >= 23) nightOwlUnlocked.value = true
  }

  function receiveCoffee(from: string) {
    pendingCoffee.value = { fromNickname: from, at: new Date().toISOString() }
  }

  function consumePendingCoffee() {
    const c = pendingCoffee.value
    pendingCoffee.value = null
    return c
  }

  function getLampLogForCalendar(): LampLogEntry[] {
    return Object.entries(lampLog.value).map(([date, seconds]) => ({ date, seconds }))
  }

  watch(
    () => ({
      nickname: nickname.value,
      whiteNoiseScene: whiteNoiseScene.value,
      flipModeEnabled: flipModeEnabled.value,
      lampLog: { ...lampLog.value },
      studentZoneSeconds: studentZoneSeconds.value,
      proZoneSeconds: proZoneSeconds.value,
      workDurationMinutes: workDurationMinutes.value,
      breakDurationMinutes: breakDurationMinutes.value,
      earlyBirdUnlocked: earlyBirdUnlocked.value,
      nightOwlUnlocked: nightOwlUnlocked.value
    }),
    (data) => saveUser(data as PersistedUser),
    { deep: true }
  )

  return {
    nickname,
    whiteNoiseScene,
    flipModeEnabled,
    totalFocusSeconds,
    lampLog,
    studentZoneSeconds,
    proZoneSeconds,
    workDurationMinutes,
    breakDurationMinutes,
    identityTag,
    pendingCoffee,
    addLampLog,
    setNickname,
    setWhiteNoiseScene,
    setFlipModeEnabled,
    setTimerDuration,
    checkTimeBasedBadges,
    earlyBirdUnlocked,
    nightOwlUnlocked,
    receiveCoffee,
    consumePendingCoffee,
    getLampLogForCalendar,
    todayRanking
  }
})
