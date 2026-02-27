import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface MidnightMessage {
  id: string
  roomId: string
  content: string
  authorNickname: string
  likes: number
  createdAt: number
}

const STORAGE_KEY = 'midnight-library-messages'

function loadFromStorage(): MidnightMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as MidnightMessage[]
      return Array.isArray(parsed) ? parsed : []
    }
  } catch {
    /* ignore */
  }
  return []
}

function saveToStorage(messages: MidnightMessage[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  } catch {
    /* ignore */
  }
}

// 模拟其他用户的寄语（无后端时的种子数据）
const SEED_MESSAGES: Omit<MidnightMessage, 'id'>[] = [
  { roomId: 'student-1', content: '考研人一起冲！', authorNickname: '夜读人', likes: 3, createdAt: Date.now() - 86400000 },
  { roomId: 'student-1', content: '专注的你们真棒', authorNickname: '同路人', likes: 5, createdAt: Date.now() - 72000000 },
  { roomId: 'student-1', content: '加油，明天会更好', authorNickname: '自习室常客', likes: 2, createdAt: Date.now() - 3600000 },
  { roomId: 'pro-1', content: '深夜改 Bug 不孤单', authorNickname: '码农小A', likes: 4, createdAt: Date.now() - 43200000 },
  { roomId: 'pro-1', content: '一起卷，一起成长', authorNickname: '职场人', likes: 6, createdAt: Date.now() - 14400000 },
]

function initMessages(): MidnightMessage[] {
  const stored = loadFromStorage()
  if (stored.length === 0) {
    const seeded = SEED_MESSAGES.map((m, i) => ({
      ...m,
      id: `seed-${i}-${Date.now()}`
    }))
    saveToStorage(seeded)
    return seeded
  }
  return stored
}

export const useMessagesStore = defineStore('messages', () => {
  const messages = ref<MidnightMessage[]>(initMessages())

  function addMessage(roomId: string, content: string, authorNickname: string) {
    const trimmed = content.trim().slice(0, 15)
    if (!trimmed) return

    const msg: MidnightMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      roomId,
      content: trimmed,
      authorNickname,
      likes: 0,
      createdAt: Date.now()
    }
    messages.value = [...messages.value, msg]
    saveToStorage(messages.value)
  }

  function likeMessage(id: string) {
    messages.value = messages.value.map(m =>
      m.id === id ? { ...m, likes: m.likes + 1 } : m
    )
    saveToStorage(messages.value)
  }

  function getTotalLikesByAuthor(nickname: string): number {
    return messages.value
      .filter(m => m.authorNickname === nickname)
      .reduce((sum, m) => sum + m.likes, 0)
  }

  function getMessagesForRoom(roomId: string): MidnightMessage[] {
    return [...messages.value]
      .filter(m => m.roomId === roomId)
      .sort((a, b) => b.createdAt - a.createdAt)
  }

  return { messages, addMessage, likeMessage, getTotalLikesByAuthor, getMessagesForRoom }
})
