<script setup lang="ts">
import { computed } from 'vue'
import type { TimerMode } from '../composables/useTimer'

const props = defineProps<{
  formattedTime: string
  mode: TimerMode
  isRunning: boolean
  progressPercent: number
  isStrictViolation?: boolean
  isFlashWarning?: boolean
}>()

const emit = defineEmits<{
  start: []
  pause: []
}>()

const modeLabel = computed(() => (props.mode === 'work' ? '专注' : '休息'))
</script>

<template>
  <div class="timer-display">
    <div v-if="isFlashWarning" class="timer-flash-warn">
      请将手机放回桌面，或回到本页
    </div>
    <div v-else-if="isStrictViolation" class="timer-strict-warn">
      离开太久，专注失败了。下次记得留在页面哦。
    </div>
    <div class="timer-mode">{{ modeLabel }}</div>
    <div class="timer-time">{{ formattedTime }}</div>
    <div class="timer-progress-bar">
      <div class="timer-progress-fill" :style="{ width: `${progressPercent}%` }" />
    </div>
    <button
      class="timer-btn"
      :class="{ 'timer-btn--pause': isRunning }"
      @click="isRunning ? emit('pause') : emit('start')"
    >
      {{ isRunning ? '暂停' : '开始' }}
    </button>
  </div>
</template>

<style scoped>
.timer-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.timer-flash-warn {
  padding: 0.5rem 1rem;
  background: rgba(230, 160, 80, 0.3);
  border-radius: 8px;
  color: #f0c870;
  font-size: 0.9rem;
  animation: flash-pulse 0.5s ease-in-out infinite;
}

@keyframes flash-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.timer-strict-warn {
  padding: 0.5rem 1rem;
  background: rgba(180, 80, 80, 0.3);
  border-radius: 8px;
  color: #e8a0a0;
  font-size: 0.9rem;
}

.timer-mode {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 0.2em;
}

.timer-time {
  font-size: 4.5rem;
  font-weight: 300;
  color: #f0e6d8;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.05em;
}

.timer-progress-bar {
  width: 200px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.timer-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #c9a85c, #e8c97a);
  border-radius: 2px;
  transition: width 1s linear;
}

.timer-btn {
  padding: 0.75rem 2rem;
  font-size: 1rem;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  background: linear-gradient(135deg, #c9a85c, #b8964a);
  color: #1a1625;
  font-weight: 600;
  transition: transform 0.2s, box-shadow 0.2s;
}

.timer-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(201, 168, 92, 0.4);
}

.timer-btn--pause {
  background: rgba(255, 255, 255, 0.15);
  color: #f0e6d8;
}

.timer-btn--pause:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
