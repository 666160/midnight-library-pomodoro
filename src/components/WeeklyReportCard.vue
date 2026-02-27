<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '../stores/user'
import { SCENE_LABELS } from '../composables/useWhiteNoise'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const user = useUserStore()
const cardRef = ref<HTMLElement | null>(null)
const generating = ref(false)

// 使用本地日期生成 YYYY-MM-DD，避免 UTC 时区导致的日期错位
function toLocalDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${day}`
}

// 本周数据：周一到周日
const weekData = computed(() => {
  const now = new Date()
  const day = now.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset)

  const dates: string[] = []
  let totalSeconds = 0
  let daysLit = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    const str = toLocalDateStr(d)
    dates.push(str)
    const sec = user.lampLog[str] ?? 0
    totalSeconds += sec
    if (sec > 0) daysLit++
  }

  return {
    start: dates[0],
    end: dates[6],
    totalSeconds,
    daysLit,
    dailySeconds: dates.map(d => user.lampLog[d] ?? 0)
  }
})

const weekLabel = computed(() => {
  const s = weekData.value.start ?? ''
  const e = weekData.value.end ?? ''
  return `${s.replace(/-/g, '.')} — ${e.replace(/-/g, '.')}`
})

const favoriteNoise = computed(() => {
  const scene = user.whiteNoiseScene
  return (SCENE_LABELS as Record<string, string>)[scene] ?? '深夜图书馆'
})

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}小时${m}分钟`
  return `${m}分钟`
}

function getMaxSeconds() {
  const arr = weekData.value.dailySeconds
  return Math.max(1, ...arr)
}

async function captureImage() {
  if (!cardRef.value) return
  generating.value = true
  try {
    const { default: html2canvas } = await import('html2canvas')
    const canvas = await html2canvas(cardRef.value, {
      backgroundColor: '#16122a',
      scale: 2
    })
    const link = document.createElement('a')
    link.download = `深夜图书馆-周报-${weekData.value.start}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch (e) {
    console.error(e)
    alert('生成图片失败')
  } finally {
    generating.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="report-overlay" @click.self="emit('close')">
      <div class="report-modal">
        <div ref="cardRef" class="report-card">
          <div class="report-header">
            <h1>深夜图书馆</h1>
            <p class="report-sub">专注周报</p>
          </div>
          <div class="report-period">{{ weekLabel }}</div>
          <div class="report-stats">
            <div class="stat-item">
              <span class="stat-value">{{ formatDuration(weekData.totalSeconds) }}</span>
              <span class="stat-label">累计专注</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ weekData.daysLit }} 天</span>
              <span class="stat-label">点亮灯火</span>
            </div>
          </div>
          <div class="report-chart">
            <div
              v-for="(sec, i) in weekData.dailySeconds"
              :key="i"
              class="chart-bar"
              :style="{ height: `${Math.max(15, (sec / getMaxSeconds()) * 75 + 15)}%` }"
            />
          </div>
          <div class="report-weekdays">
            <span v-for="d in ['一','二','三','四','五','六','日']" :key="d">{{ d }}</span>
          </div>
          <p class="report-noise">本周最爱 · {{ favoriteNoise }}</p>
          <p class="report-footer">与同路人隔屏守望</p>
        </div>
        <div class="report-actions">
          <button class="btn-download" :disabled="generating" @click="captureImage">
            {{ generating ? '生成中...' : '保存长图' }}
          </button>
          <button class="btn-close" @click="emit('close')">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.report-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.report-modal {
  max-height: 90vh;
  overflow-y: auto;
}

.report-card {
  width: 340px;
  padding: 2rem;
  background: linear-gradient(180deg, #1a1525 0%, #16122a 50%, #0f0d18 100%);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 20px;
  color: #f0e6d8;
}

.report-header h1 {
  font-size: 1.8rem;
  color: #e8c97a;
  margin: 0;
}

.report-sub {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0.25rem 0 0;
}

.report-period {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
  margin: 1.5rem 0 1rem;
}

.report-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-value {
  font-size: 1.4rem;
  font-weight: 600;
  color: #e8c97a;
}

.stat-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
}

.report-chart {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 80px;
  margin-bottom: 0.5rem;
}

.chart-bar {
  flex: 1;
  min-width: 20px;
  min-height: 12px; /* 无数据时也保持统一最小高度 */
  background: linear-gradient(180deg, #e8c97a, #b8964a);
  border-radius: 4px 4px 0 0;
  transition: height 0.5s ease;
}

.report-weekdays {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 1.5rem;
}

.report-noise {
  font-size: 0.9rem;
  color: rgba(232, 201, 122, 0.9);
  margin: 0 0 0.5rem;
}

.report-footer {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.35);
  margin: 0;
}

.report-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  justify-content: center;
}

.btn-download {
  padding: 0.65rem 1.5rem;
  background: linear-gradient(135deg, #c9a85c, #b8964a);
  border: none;
  border-radius: 10px;
  color: #1a1625;
  font-weight: 600;
  cursor: pointer;
}

.btn-download:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-close {
  padding: 0.65rem 1.5rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: #f0e6d8;
  cursor: pointer;
}
</style>
