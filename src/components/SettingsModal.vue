<template>
  <Teleport to="body">
    <div v-if="visible" class="settings-modal-overlay" @click.self="$emit('close')">
      <div class="settings-modal">
        <h3 class="modal-title">设置</h3>

        <section class="settings-section">
          <h4 class="section-title">昵称</h4>
          <input
            v-model="localNickname"
            type="text"
            class="settings-input"
            placeholder="请输入昵称"
            maxlength="12"
          />
        </section>

        <section class="settings-section">
          <h4 class="section-title">番茄钟时长</h4>
          <p class="section-desc">修改后刷新页面生效</p>
          <div class="duration-row">
            <label>
              <span>专注</span>
              <input
                v-model.number="localWork"
                type="number"
                min="5"
                max="60"
                class="settings-input duration-input"
              />
              分钟
            </label>
            <label>
              <span>休息</span>
              <input
                v-model.number="localBreak"
                type="number"
                min="1"
                max="30"
                class="settings-input duration-input"
              />
              分钟
            </label>
          </div>
        </section>

        <section class="settings-section">
          <h4 class="section-title">白噪音</h4>
          <select v-model="localWhiteNoise" class="settings-select">
            <option
              v-for="opt in whiteNoiseOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </section>

        <section class="settings-section">
          <h4 class="section-title">翻转防作弊</h4>
          <label class="checkbox-label">
            <input v-model="localFlipMode" type="checkbox" />
            <span>离开/拿起 10s 报警，30s 断灯</span>
          </label>
        </section>

        <div class="modal-actions">
          <button class="btn-secondary" @click="$emit('close')">取消</button>
          <button class="btn-primary" @click="confirm">保存</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { WHITE_NOISE_SCENES } from '../composables/useWhiteNoise'
import type { WhiteNoiseScene } from '../composables/useWhiteNoise'

const whiteNoiseOptions = WHITE_NOISE_SCENES

const props = defineProps<{
  visible: boolean
  nickname: string
  workMinutes: number
  breakMinutes: number
  whiteNoiseScene: WhiteNoiseScene
  flipModeEnabled: boolean
}>()

const emit = defineEmits<{
  close: []
  save: [data: {
    nickname: string
    workMinutes: number
    breakMinutes: number
    whiteNoiseScene: WhiteNoiseScene
    flipModeEnabled: boolean
  }]
}>()

const localNickname = ref(props.nickname)
const localWork = ref(props.workMinutes)
const localBreak = ref(props.breakMinutes)
const localWhiteNoise = ref<WhiteNoiseScene>(props.whiteNoiseScene)
const localFlipMode = ref(props.flipModeEnabled)

watch(() => props.visible, (v) => {
  if (v) {
    localNickname.value = props.nickname
    localWork.value = props.workMinutes
    localBreak.value = props.breakMinutes
    localWhiteNoise.value = props.whiteNoiseScene
    localFlipMode.value = props.flipModeEnabled
  }
})

watch(
  () => [props.nickname, props.workMinutes, props.breakMinutes, props.whiteNoiseScene, props.flipModeEnabled],
  ([n, w, b, s, f]) => {
    localNickname.value = n as string
    localWork.value = w as number
    localBreak.value = b as number
    localWhiteNoise.value = s as WhiteNoiseScene
    localFlipMode.value = f as boolean
  }
)

function confirm() {
  const trimmed = String(localNickname.value).trim().slice(0, 12)
  const work = Math.min(60, Math.max(5, Number(localWork.value) || 25))
  const breakMins = Math.min(30, Math.max(1, Number(localBreak.value) || 5))
  emit('save', {
    nickname: trimmed || props.nickname,
    workMinutes: work,
    breakMinutes: breakMins,
    whiteNoiseScene: localWhiteNoise.value,
    flipModeEnabled: localFlipMode.value
  })
  emit('close')
}
</script>

<style scoped>
.settings-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.settings-modal {
  width: 90%;
  max-width: 360px;
  padding: 1.5rem;
  background: linear-gradient(160deg, #1a1525 0%, #16122a 100%);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 14px;
}

.modal-title {
  font-size: 1.1rem;
  color: #e8c97a;
  margin: 0 0 1.25rem;
}

.settings-section {
  margin-bottom: 1.25rem;
}

.section-title {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 0.5rem;
}

.section-desc {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.4);
  margin: 0 0 0.5rem;
}

.settings-input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 8px;
  color: #f0e6d8;
  font-size: 1rem;
  box-sizing: border-box;
}

.duration-row {
  display: flex;
  gap: 1rem;
}

.duration-row label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
}

.duration-input {
  width: 4rem;
  text-align: center;
}

.settings-select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 8px;
  color: #f0e6d8;
  font-size: 1rem;
  cursor: pointer;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
}

.modal-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  justify-content: flex-end;
}

.btn-primary {
  padding: 0.5rem 1.25rem;
  background: rgba(232, 201, 122, 0.3);
  border: 1px solid #e8c97a;
  border-radius: 8px;
  color: #e8c97a;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-secondary {
  padding: 0.5rem 1rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  font-size: 0.9rem;
}
</style>
