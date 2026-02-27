<script setup lang="ts">
import type { SeatUser } from '../stores/library'

defineProps<{
  user: SeatUser
  x: number
  y: number
}>()
</script>

<template>
  <div class="tooltip" :style="{ left: `${x}px`, top: `${y}px` }">
    <div class="tooltip__nickname">{{ user.nickname }}</div>
    <div class="tooltip__status">{{ user.status }}</div>
  </div>
</template>

<style scoped>
.tooltip {
  position: fixed;
  z-index: 100;
  padding: 0.5rem 0.75rem;
  background: rgba(25, 22, 35, 0.95);
  border: 1px solid rgba(232, 201, 122, 0.4);
  border-radius: 8px;
  color: #f0e6d8;
  font-size: 0.85rem;
  pointer-events: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.tooltip__nickname {
  font-weight: 600;
  color: #e8c97a;
}

.tooltip__status {
  color: rgba(255, 255, 255, 0.7);
  margin-top: 0.25rem;
}
</style>
