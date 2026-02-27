<script setup lang="ts">
import { computed } from 'vue'
import type { SeatUser } from '../stores/library'
import type { LightLevel } from '../composables/useLightEvolution'

const props = defineProps<{
  index: number
  occupant?: SeatUser | null
  isMe?: boolean
  isLit?: boolean
  lightLevel?: LightLevel
  isFlashWarning?: boolean
}>()

const showTooltip = defineModel<boolean>('showTooltip', { default: false })
const tooltipUser = defineModel<SeatUser | null>('tooltipUser', { default: null })

const glowClass = computed(() => {
  if (!props.isLit) return ''
  const classes = ['seat--lit']
  if (props.isMe && props.lightLevel) {
    classes.push(`seat--lit-${props.lightLevel}`)
  }
  if (props.isMe && props.isFlashWarning) {
    classes.push('seat--flash-warning')
  }
  return classes.join(' ')
})

function handleHover(enter: boolean) {
  if (enter && props.occupant && !props.occupant.isHidden) {
    showTooltip.value = true
    tooltipUser.value = props.occupant
  } else {
    showTooltip.value = false
    tooltipUser.value = null
  }
}

function handleClick() {
  if (props.occupant && !props.occupant.isHidden) {
    showTooltip.value = true
    tooltipUser.value = props.occupant
  }
}
</script>

<template>
  <div
    class="seat"
    :class="[glowClass, { 'seat--me': isMe }]"
    @mouseenter="handleHover(true)"
    @mouseleave="handleHover(false)"
    @click="handleClick"
  >
    <div class="seat__lamp">
      <div
        v-if="isMe && isLit && (lightLevel === 'stardust' || lightLevel === 'firefly')"
        class="lamp-particles"
        :class="{ 'lamp-particles--firefly': lightLevel === 'firefly' }"
      >
        <span v-for="i in 8" :key="i" class="particle" :style="{ '--angle': `${(i - 1) * 45}deg`, '--delay': `${(i - 1) * 0.15}s` }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.seat {
  aspect-ratio: 1;
  background: rgba(30, 30, 50, 0.6);
  border-radius: 6px;
  border: 1px solid rgba(80, 70, 100, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
  transition: background 0.2s, border-color 0.2s;
}

.seat:hover {
  background: rgba(40, 38, 55, 0.8);
}

.seat__lamp {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(60, 55, 70, 0.5);
  box-shadow: none;
  transition: background 0.8s ease, box-shadow 0.8s ease;
}

.seat--lit .seat__lamp {
  position: relative;
  background: #e8c97a;
  box-shadow:
    0 0 12px rgba(232, 201, 122, 0.6),
    0 0 24px rgba(232, 201, 122, 0.3),
    inset 0 0 8px rgba(255, 240, 180, 0.4);
  animation:
    lamp-fade-in 0.8s ease,
    lamp-breathe 3.2s ease-in-out infinite;
}

/* 普通微光：暗淡柔和 */
.seat--lit-faint.seat--me .seat__lamp {
  background: #a8a090;
  box-shadow:
    0 0 6px rgba(168, 160, 144, 0.4),
    0 0 14px rgba(168, 160, 144, 0.2),
    inset 0 0 4px rgba(200, 195, 180, 0.3);
}

/* 琥珀暖光：默认进阶 */
.seat--lit-amber.seat--me .seat__lamp,
.seat--me.seat--lit:not([class*="seat--lit-"]) .seat__lamp {
  background: #f0d890;
  box-shadow:
    0 0 16px rgba(240, 216, 144, 0.8),
    0 0 32px rgba(240, 216, 144, 0.4),
    inset 0 0 10px rgba(255, 248, 200, 0.5);
}

/* 萤火：100h+ 解锁专属暖青色灯光 */
.seat--lit-firefly.seat--me .seat__lamp {
  background: linear-gradient(135deg, #8fc9b4 0%, #a8ddce 50%, #7abda8 100%);
  box-shadow:
    0 0 18px rgba(143, 201, 180, 0.7),
    0 0 36px rgba(143, 201, 180, 0.4),
    inset 0 0 10px rgba(200, 240, 220, 0.4);
}

/* 星尘光：青白粒子效果 */
.seat--lit-stardust.seat--me .seat__lamp {
  background: linear-gradient(135deg, #b8d4e8 0%, #d0e8f8 50%, #a8c8e0 100%);
  box-shadow:
    0 0 20px rgba(180, 210, 230, 0.8),
    0 0 40px rgba(160, 200, 230, 0.5),
    inset 0 0 12px rgba(255, 255, 255, 0.5);
}

.lamp-particles {
  position: absolute;
  inset: -20px;
  pointer-events: none;
}

.lamp-particles .particle {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: rgba(200, 230, 255, 0.8);
  top: 50%;
  left: 50%;
  animation: particle-float 2.5s ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

.lamp-particles--firefly .particle {
  background: rgba(160, 220, 200, 0.85);
}

@keyframes particle-float {
  0%, 100% {
    transform: translate(-50%, -50%) rotate(var(--angle, 0deg)) translateY(0) scale(0.6);
    opacity: 0.6;
  }
  50% {
    transform: translate(-50%, -50%) rotate(var(--angle, 0deg)) translateY(-10px) scale(1);
    opacity: 1;
  }
}

@keyframes lamp-fade-in {
  from {
    opacity: 0.3;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* 灯光呼吸效果：亮度与光晕轻柔起伏 */
@keyframes lamp-breathe {
  0%, 100% {
    opacity: 0.88;
    filter: brightness(0.92);
    transform: scale(0.98);
  }
  50% {
    opacity: 1;
    filter: brightness(1.08);
    transform: scale(1.02);
  }
}

/* 翻转模式：拿起手机 10 秒后闪烁报警 */
.seat--flash-warning .seat__lamp {
  animation: lamp-flash-alert 0.4s ease-in-out infinite;
}

@keyframes lamp-flash-alert {
  0%, 100% {
    opacity: 1;
    filter: brightness(1) hue-rotate(0deg);
  }
  50% {
    opacity: 0.6;
    filter: brightness(1.4) hue-rotate(-15deg);
  }
}
</style>
