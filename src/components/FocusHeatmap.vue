<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  lampLog: Record<string, number>
  weeks?: number
}>()

const WEEKS = props.weeks ?? 12
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

// 生成过去 N 周的热力图：行=星期几，列=周数（仿 GitHub）
const heatmapData = computed(() => {
  const grid: { date: string; seconds: number }[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: WEEKS }, () => ({ date: '', seconds: 0 }))
  )

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let maxSeconds = 0

  for (let i = 0; i < WEEKS * 7; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - (WEEKS * 7 - 1 - i))
    const dateStr = d.toISOString().slice(0, 10)
    const seconds = props.lampLog[dateStr] ?? 0
    if (seconds > maxSeconds) maxSeconds = seconds
    const dayOfWeek = d.getDay()
    const weekIdx = Math.floor(i / 7)
    const row = grid[dayOfWeek]
    if (row) row[weekIdx] = { date: dateStr, seconds }
  }

  return { grid, maxSeconds }
})

function getBrightness(seconds: number): number {
  const max = heatmapData.value?.maxSeconds ?? 0
  if (max === 0 || seconds === 0) return 0
  return Math.min(1, 0.15 + (seconds / max) * 0.85)
}
</script>

<template>
  <div class="heatmap">
    <div class="heatmap-legend">
      <span>少</span>
      <div class="legend-squares">
        <span v-for="i in 4" :key="i" class="leg" :style="{ opacity: 0.2 + (i - 1) * 0.25 }" />
      </div>
      <span>多</span>
    </div>
    <div class="heatmap-grid">
      <div v-for="(row, dayIdx) in heatmapData.grid" :key="dayIdx" class="heatmap-row">
        <span class="row-label">{{ WEEKDAYS[dayIdx] }}</span>
        <div class="row-cells">
          <div
            v-for="(cell, wi) in row"
            :key="`${dayIdx}-${wi}`"
            class="heatmap-cell"
            :class="{ 'heatmap-cell--lit': cell.seconds > 0 }"
            :style="{
              opacity: cell.seconds > 0 ? 1 : 1,
              background: cell.seconds > 0
                ? `rgba(232, 201, 122, ${getBrightness(cell.seconds)})`
                : 'rgba(40, 38, 50, 0.9)',
              boxShadow: cell.seconds > 0
                ? `0 0 6px rgba(232, 201, 122, ${getBrightness(cell.seconds) * 0.6})`
                : 'none'
            }"
            :title="`${cell.date} · ${cell.seconds ? Math.round(cell.seconds / 60) + ' 分钟' : '无'}`"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.heatmap {
  margin-top: 0.5rem;
}

.heatmap-legend {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 0.5rem;
}

.legend-squares {
  display: flex;
  gap: 2px;
}

.legend-squares .leg {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: #e8c97a;
}

.heatmap-grid {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.heatmap-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.row-label {
  width: 14px;
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.4);
}

.row-cells {
  display: flex;
  gap: 2px;
  flex-wrap: nowrap;
}

.heatmap-cell {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  transition: background 0.2s, box-shadow 0.2s;
}
</style>
