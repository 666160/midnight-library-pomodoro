<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  visible: boolean
  roomId: string
}>()

const emit = defineEmits<{
  submit: [content: string]
  skip: []
}>()

const MAX_LENGTH = 15
const input = ref('')
const placeholder = '给在这个房间努力的同路人留一句话吧。'

watch(() => props.visible, (v) => {
  if (v) input.value = ''
})

function submit() {
  const t = input.value.trim().slice(0, MAX_LENGTH)
  if (t) {
    emit('submit', t)
  }
  emit('skip')
}

function skip() {
  emit('skip')
}

function onInput(e: Event) {
  const el = e.target as HTMLTextAreaElement
  if (el.value.length > MAX_LENGTH) {
    el.value = el.value.slice(0, MAX_LENGTH)
  }
  input.value = el.value
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-overlay" @click.self="skip">
      <div class="modal-message">
        <p class="message-prompt">{{ placeholder }}</p>
        <textarea
          v-model="input"
          class="message-input"
          :placeholder="placeholder"
          maxlength="15"
          rows="2"
          autofocus
          @input="onInput"
        />
        <div class="message-meta">
          <span class="char-count">{{ input.length }}/15</span>
        </div>
        <div class="message-actions">
          <button class="btn-submit" :disabled="!input.trim()" @click="submit">
            留下寄语
          </button>
          <button class="btn-skip" @click="skip">跳过</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
}

.modal-message {
  background: linear-gradient(180deg, #1f1a2e, #16122a);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 16px;
  padding: 1.5rem;
  max-width: 360px;
  width: 90%;
}

.message-prompt {
  font-size: 0.95rem;
  color: #f0e6d8;
  margin: 0 0 0.75rem;
}

.message-input {
  width: 100%;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(232, 201, 122, 0.25);
  border-radius: 10px;
  color: #f0e6d8;
  font-size: 0.95rem;
  resize: none;
  box-sizing: border-box;
}

.message-input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

.message-meta {
  margin-top: 0.5rem;
  text-align: right;
}

.char-count {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.4);
}

.message-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.btn-submit {
  flex: 1;
  padding: 0.65rem 1.25rem;
  background: linear-gradient(135deg, #c9a85c, #b8964a);
  border: none;
  border-radius: 10px;
  color: #1a1625;
  font-weight: 600;
  cursor: pointer;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-skip {
  padding: 0.65rem 1.25rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
}
</style>
