<template>
  <div v-if="visible" class="rain-effect" aria-hidden="true">
    <div class="rain-layer">
      <span
        v-for="i in 40"
        :key="i"
        class="drop"
        :style="dropStyle(i)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    visible?: boolean
  }>(),
  { visible: false }
)

function dropStyle(i: number) {
  const left = ((i * 137) % 100) + '%'
  const duration = 1.2 + (i % 5) * 0.3
  const delay = (i % 20) * 0.05
  const opacity = 0.15 + (i % 4) * 0.08
  return {
    left,
    animationDuration: `${duration}s`,
    animationDelay: `${delay}s`,
    opacity: String(opacity)
  }
}
</script>

<style scoped>
.rain-effect {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9998;
  overflow: hidden;
}

.rain-layer {
  position: absolute;
  inset: 0;
}

.drop {
  position: absolute;
  width: 1px;
  height: 40px;
  top: -50px;
  background: linear-gradient(
    to bottom,
    transparent,
    rgba(200, 220, 255, 0.6),
    transparent
  );
  animation: rain-fall linear infinite;
}

@keyframes rain-fall {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(100vh);
  }
}
</style>
