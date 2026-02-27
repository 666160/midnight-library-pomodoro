import { defineStore } from 'pinia'
import { ref } from 'vue'

export type FocusMood = 'offline' | 'tired' | 'flow' | 'peaceful'

export const MOOD_OPTIONS: { value: FocusMood; label: string; emoji: string }[] = [
  { value: 'offline', label: '离线感', emoji: '😴' },
  { value: 'tired', label: '疲惫', emoji: '🥱' },
  { value: 'flow', label: '心流', emoji: '🎯' },
  { value: 'peaceful', label: '平和', emoji: '😌' }
]

const STORAGE_KEY = 'midnight-library-mood'

function load(): Record<string, FocusMood> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return typeof parsed === 'object' ? parsed : {}
    }
  } catch {
    /* ignore */
  }
  return {}
}

function save(data: Record<string, FocusMood>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    /* ignore */
  }
}

export const useMoodStore = defineStore('mood', () => {
  const moodLog = ref<Record<string, FocusMood>>(load())

  function setMood(date: string, mood: FocusMood) {
    moodLog.value = { ...moodLog.value, [date]: mood }
    save(moodLog.value)
  }

  function getMood(date: string): FocusMood | undefined {
    return moodLog.value[date]
  }

  return { moodLog, setMood, getMood }
})
