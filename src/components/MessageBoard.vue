<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { MidnightMessage } from '../stores/messages'

const props = defineProps<{
  messages: MidnightMessage[]
}>()

const emit = defineEmits<{
  like: [id: string]
}>()

const currentIndex = ref(0)
let intervalId: ReturnType<typeof setInterval> | null = null

const displayMessage = computed(() => {
  const list = props.messages
  if (list.length === 0) return null
  return list[currentIndex.value % list.length]
})

function next() {
  if (props.messages.length <= 1) return
  currentIndex.value = (currentIndex.value + 1) % props.messages.length
}

function like(id: string) {
  emit('like', id)
}

onMounted(() => {
  if (props.messages.length > 1) {
    intervalId = setInterval(next, 5000)
  }
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<template>
  <Transition name="msg-fade">
    <div v-if="displayMessage" class="message-board">
      <div class="message-content" :key="displayMessage.id">
        <p class="message-text">「{{ displayMessage.content }}」</p>
        <div class="message-footer">
          <span class="message-author">— {{ displayMessage.authorNickname }}</span>
          <button
            class="btn-warmth"
            title="温暖"
            @click="like(displayMessage!.id)"
          >
            ♡ {{ displayMessage.likes }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.msg-fade-enter-active,
.msg-fade-leave-active {
  transition: opacity 0.4s ease;
}
.msg-fade-enter-from,
.msg-fade-leave-to {
  opacity: 0;
}

.message-board {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  background: rgba(232, 201, 122, 0.06);
  border: 1px solid rgba(232, 201, 122, 0.2);
  border-radius: 10px;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.message-text {
  font-size: 0.9rem;
  color: #e8dcc8;
  margin: 0;
  font-style: italic;
}

.message-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-author {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
}

.btn-warmth {
  background: none;
  border: none;
  color: #e8c97a;
  font-size: 0.85rem;
  cursor: pointer;
  padding: 0.2rem 0.5rem;
  transition: transform 0.2s;
}

.btn-warmth:hover {
  transform: scale(1.1);
}
</style>
