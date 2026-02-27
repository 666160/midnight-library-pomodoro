<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '../stores/user'
import { useLibraryStore } from '../stores/library'
import { useMoodStore } from '../stores/mood'
import { MOOD_OPTIONS } from '../stores/mood'
import {
  getAchievementMetaphor,
  getTodayFocusSeconds
} from '../composables/useAchievementMetaphor'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const user = useUserStore()
const lib = useLibraryStore()
const moodStore = useMoodStore()
const posterRef = ref<HTMLElement | null>(null)
const generating = ref(false)

const todayStr = computed(() => new Date().toISOString().slice(0, 10))
const todaySeconds = computed(() => getTodayFocusSeconds(user.lampLog))
const todayMood = computed(() => moodStore.getMood(todayStr.value))
const metaphor = computed(() =>
  todaySeconds.value > 0 ? getAchievementMetaphor(todaySeconds.value) : '点亮第一盏灯，开启今日专注'
)

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h} 小时 ${m} 分钟`
  return `${m} 分钟`
}

const roomLabel = computed(() => lib.currentRoom?.name ?? '自习室')

const seatLabel = computed(() => {
  const idx = lib.userSeatIndex
  if (idx != null) return `座位 ${idx + 1}`
  return '座位 —'
})

const moodDisplay = computed(() => {
  const m = todayMood.value
  if (!m) return { emoji: '✨', label: '今日专注' }
  return MOOD_OPTIONS.find(o => o.value === m) ?? { emoji: '✨', label: '今日专注' }
})

const dateLabel = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
})

async function exportPoster() {
  if (!posterRef.value) return
  generating.value = true
  try {
    const { default: html2canvas } = await import('html2canvas')
    const canvas = await html2canvas(posterRef.value, {
      backgroundColor: '#0f0d18',
      scale: 2
    })
    const link = document.createElement('a')
    link.download = `深夜图书馆-${todayStr.value}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch (e) {
    console.error(e)
    alert('生成海报失败')
  } finally {
    generating.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="poster-overlay" @click.self="emit('close')">
      <div class="poster-modal">
        <div ref="posterRef" class="poster-card">
          <div class="poster-bg" />
          <header class="poster-header">
            <span class="poster-brand">深夜图书馆</span>
            <span class="poster-date">{{ dateLabel }}</span>
          </header>
          <div class="poster-body">
            <div class="poster-focus">
              <span class="poster-focus-value">{{ formatDuration(todaySeconds) }}</span>
              <span class="poster-focus-label">今日专注</span>
            </div>
            <p class="poster-metaphor">{{ metaphor }}</p>
            <div class="poster-meta">
              <span class="poster-mood">
                {{ moodDisplay.emoji }} {{ moodDisplay.label }}
              </span>
              <span class="poster-seat">
                {{ roomLabel }} · {{ seatLabel }}
              </span>
            </div>
          </div>
          <footer class="poster-footer">
            与同路人隔屏守望 · 专注不是孤军奋战
          </footer>
        </div>
        <div class="poster-actions">
          <button class="poster-download" :disabled="generating" @click="exportPoster">
            {{ generating ? '生成中...' : '保存海报' }}
          </button>
          <button class="poster-close" @click="emit('close')">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.poster-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.poster-modal {
  max-height: 90vh;
  overflow-y: auto;
}

.poster-card {
  width: 360px;
  min-height: 480px;
  padding: 2rem;
  background: linear-gradient(165deg, #0f0d18 0%, #16122a 40%, #1a1525 100%);
  border: 2px solid rgba(232, 201, 122, 0.4);
  border-radius: 24px;
  color: #f0e6d8;
  position: relative;
  overflow: hidden;
}

.poster-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 80% 50% at 50% 0%, rgba(232, 201, 122, 0.08) 0%, transparent 60%),
    radial-gradient(ellipse 60% 40% at 80% 100%, rgba(180, 150, 100, 0.06) 0%, transparent 50%);
  pointer-events: none;
}

.poster-header {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 2rem;
}

.poster-brand {
  font-size: 1.5rem;
  font-weight: 700;
  color: #e8c97a;
  letter-spacing: 0.05em;
}

.poster-date {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
}

.poster-body {
  position: relative;
  text-align: center;
}

.poster-focus {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 1.5rem;
}

.poster-focus-value {
  font-size: 2.5rem;
  font-weight: 600;
  color: #e8c97a;
  font-variant-numeric: tabular-nums;
}

.poster-focus-label {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.5);
}

.poster-metaphor {
  font-size: 1rem;
  line-height: 1.6;
  color: rgba(232, 201, 122, 0.95);
  margin: 0 0 1.5rem;
  font-style: italic;
}

.poster-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.7);
}

.poster-footer {
  position: relative;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(232, 201, 122, 0.2);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.4);
  text-align: center;
}

.poster-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  justify-content: center;
}

.poster-download {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #c9a85c, #b8964a);
  border: none;
  border-radius: 12px;
  color: #1a1625;
  font-weight: 600;
  cursor: pointer;
}

.poster-download:disabled {
  opacity: 0.6;
}

.poster-close {
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #f0e6d8;
  cursor: pointer;
}
</style>
