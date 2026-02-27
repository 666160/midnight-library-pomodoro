<script setup lang="ts">
import { computed, provide } from 'vue'
import { useWeather } from './composables/useWeather'
import { useAmbient } from './composables/useAmbient'
import { useWeatherStore } from './stores/weather'
import RainEffect from './components/RainEffect.vue'

const { refetch: refetchWeather } = useWeather()
provide('weatherRefetch', refetchWeather)
const ambient = useAmbient()
const weatherStore = useWeatherStore()

const appClass = computed(() => ['app-root', ambient.ambientClass.value].filter(Boolean).join(' '))
const appStyle = computed(() => ambient.cssVars.value)
const showRain = computed(() => weatherStore.isRaining)
</script>

<template>
  <div :class="appClass" :style="appStyle" class="app-wrapper">
    <RouterView />
    <RainEffect :visible="showRain" />
  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'DM Sans', 'Noto Sans SC', system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  min-height: 100vh;
}

.app-wrapper {
  min-height: 100vh;
}

/* 昼夜氛围：凌晨 3 点更暖更深 */
.ambient--deep-warm .library-view,
.ambient--deep-warm .stats-view {
  background: linear-gradient(
    160deg,
    var(--ambient-bg-light, #141020) 0%,
    var(--ambient-bg-mid, #110e1a) 50%,
    var(--ambient-bg-deep, #0a0812) 100%
  ) !important;
}

/* 晨曦蓝调：清晨 6 点 */
.ambient--dawn-blue .library-view,
.ambient--dawn-blue .stats-view {
  background: linear-gradient(
    160deg,
    var(--ambient-bg-light, #161a2e) 0%,
    var(--ambient-bg-mid, #12152a) 50%,
    var(--ambient-bg-deep, #0d0e1a) 100%
  ) !important;
}
</style>
