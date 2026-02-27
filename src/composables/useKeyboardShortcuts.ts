/**
 * 键盘快捷键
 * - Space: 开始/暂停番茄钟（焦点不在输入框时）
 * - Esc: 关闭当前弹窗
 */

import { onMounted, onUnmounted } from 'vue'

export interface ShortcutHandlers {
  onSpace?: () => void
  onEscape?: () => void
}

const INPUT_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']

function isInputFocused(): boolean {
  const el = document.activeElement
  if (!el) return false
  return INPUT_TAGS.includes(el.tagName) || (el as HTMLElement).isContentEditable
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  function handleKeydown(e: KeyboardEvent) {
    if (e.key === ' ') {
      if (!isInputFocused() && handlers.onSpace) {
        e.preventDefault()
        handlers.onSpace()
      }
    } else if (e.key === 'Escape') {
      if (handlers.onEscape) {
        e.preventDefault()
        handlers.onEscape()
      }
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
  })
}
