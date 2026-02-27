<script setup lang="ts">
import { ref } from 'vue'
import { MOOD_OPTIONS, type FocusMood } from '../stores/mood'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  select: [mood: FocusMood]
  skip: []
}>()

const selected = ref<FocusMood | null>(null)

function choose(mood: FocusMood) {
  selected.value = mood
  emit('select', mood)
}

function skip() {
  emit('skip')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="mood-overlay" @click.self="skip">
      <div class="mood-modal">
        <p class="mood-prompt">刚刚专注完，此刻的心情是？</p>
        <div class="mood-options">
          <button
            v-for="opt in MOOD_OPTIONS"
            :key="opt.value"
            class="mood-btn"
            :class="{ 'mood-btn--selected': selected === opt.value }"
            @click="choose(opt.value)"
          >
            <span class="mood-emoji">{{ opt.emoji }}</span>
            <span class="mood-label">{{ opt.label }}</span>
          </button>
        </div>
        <button class="mood-skip" @click="skip">跳过</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.mood-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1002;
}

.mood-modal {
  background: linear-gradient(180deg, #1f1a2e, #16122a);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 20px;
  padding: 1.5rem;
  max-width: 340px;
}

.mood-prompt {
  font-size: 1rem;
  color: #f0e6d8;
  margin: 0 0 1rem;
}

.mood-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.mood-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(232, 201, 122, 0.2);
  border-radius: 12px;
  color: #f0e6d8;
  cursor: pointer;
  transition: all 0.2s;
}

.mood-btn:hover {
  background: rgba(232, 201, 122, 0.15);
  border-color: rgba(232, 201, 122, 0.4);
}

.mood-btn--selected {
  background: rgba(232, 201, 122, 0.2);
  border-color: #e8c97a;
}

.mood-emoji {
  font-size: 1.8rem;
}

.mood-label {
  font-size: 0.85rem;
}

.mood-skip {
  width: 100%;
  padding: 0.5rem;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.45);
  font-size: 0.9rem;
  cursor: pointer;
}
</style>
