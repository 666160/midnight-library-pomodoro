import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface TodoItem {
  id: string
  text: string
  done: boolean
  completedAtSession?: number  // 在第几次番茄钟完成
}

const STORAGE_KEY = 'midnight-library-todos'

function load(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const arr = JSON.parse(raw)
      return Array.isArray(arr) ? arr : []
    }
  } catch {
    /* ignore */
  }
  return []
}

function save(items: TodoItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* ignore */
  }
}

export const useTodosStore = defineStore('todos', () => {
  const items = ref<TodoItem[]>(load())
  let doneCountAtSessionStart = 0

  function onSessionStart() {
    doneCountAtSessionStart = items.value.filter(t => t.done).length
  }

  function getNewlyCompletedCount(): number {
    const nowDone = items.value.filter(t => t.done).length
    return Math.max(0, nowDone - doneCountAtSessionStart)
  }

  function add(text: string) {
    const t = text.trim()
    if (!t) return
    items.value = [
      ...items.value,
      { id: `todo-${Date.now()}`, text: t, done: false }
    ]
    save(items.value)
  }

  function toggle(id: string) {
    items.value = items.value.map(item =>
      item.id === id ? { ...item, done: !item.done } : item
    )
    save(items.value)
  }

  function remove(id: string) {
    items.value = items.value.filter(item => item.id !== id)
    save(items.value)
  }

  function getCompletedThisSession(): TodoItem[] {
    return items.value.filter(t => t.done)
  }

  function countCompletedThisSession(): number {
    return items.value.filter(t => t.done).length
  }

  function clearCompleted() {
    items.value = items.value.filter(item => !item.done)
    save(items.value)
  }

  return {
    items,
    add,
    toggle,
    remove,
    onSessionStart,
    getNewlyCompletedCount,
    getCompletedThisSession,
    countCompletedThisSession,
    clearCompleted,
    save
  }
})
