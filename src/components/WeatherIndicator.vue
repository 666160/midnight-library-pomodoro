<template>
  <div
    class="weather-indicator"
    :class="{ 'weather-indicator--loading': weatherStore.isLoading }"
    :title="weatherLabel + ' · 点击刷新'"
    @click="handleClick"
  >
    <template v-if="weatherStore.isLoading">
      <span class="weather-icon">⋯</span>
      <span class="weather-text">获取中</span>
    </template>
    <template v-else-if="weatherStore.temperature != null || weatherStore.weatherCode != null">
      <span class="weather-icon">{{ weatherIcon }}</span>
      <span class="weather-text">
        <template v-if="weatherStore.temperature != null">{{ weatherStore.temperature }}°</template>
        <template v-else>{{ weatherLabel }}</template>
      </span>
    </template>
    <template v-else>
      <span class="weather-icon">—</span>
      <span class="weather-text">—</span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useWeatherStore } from '../stores/weather'

const weatherStore = useWeatherStore()
const refetch = inject<() => void>('weatherRefetch')

function handleClick() {
  if (refetch && !weatherStore.isLoading) refetch()
}

// WMO 天气代码简表
const CODE_MAP: Record<number, { icon: string; label: string }> = {
  0: { icon: '☀️', label: '晴' },
  1: { icon: '🌤️', label: '少云' },
  2: { icon: '⛅', label: '多云' },
  3: { icon: '☁️', label: '阴' },
  45: { icon: '🌫️', label: '雾' },
  48: { icon: '🌫️', label: '雾凇' },
  51: { icon: '🌧️', label: '毛毛雨' },
  53: { icon: '🌧️', label: '小雨' },
  55: { icon: '🌧️', label: '中雨' },
  61: { icon: '🌧️', label: '小雨' },
  63: { icon: '🌧️', label: '中雨' },
  65: { icon: '🌧️', label: '大雨' },
  80: { icon: '🌦️', label: '阵雨' },
  81: { icon: '🌦️', label: '阵雨' },
  82: { icon: '⛈️', label: '强阵雨' },
  95: { icon: '⛈️', label: '雷雨' },
  96: { icon: '⛈️', label: '雷阵雨' },
  99: { icon: '⛈️', label: '强雷暴' }
}

function getByCode(code: number | null): { icon: string; label: string } {
  if (code == null) return { icon: '—', label: '—' }
  if (CODE_MAP[code]) return CODE_MAP[code]
  if (code >= 56 && code <= 67) return { icon: '🌧️', label: '雨' }
  if (code >= 71 && code <= 77) return { icon: '🌨️', label: '雪' }
  return { icon: '⛅', label: '—' }
}

const weatherIcon = computed(() =>
  getByCode(weatherStore.weatherCode).icon
)
const weatherLabel = computed(() =>
  getByCode(weatherStore.weatherCode).label
)
</script>

<style scoped>
.weather-indicator {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.6rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(232, 201, 122, 0.2);
  border-radius: 8px;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: background 0.2s;
}

.weather-indicator:not(.weather-indicator--loading):hover {
  background: rgba(255, 255, 255, 0.08);
}

.weather-icon {
  font-size: 1rem;
  line-height: 1;
}

.weather-text {
  font-weight: 500;
  letter-spacing: 0.02em;
}
</style>
