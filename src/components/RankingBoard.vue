<script setup lang="ts">
import { computed } from 'vue'
import type { Zone } from '../stores/library'

const props = withDefaults(
  defineProps<{
    zone: Zone
    entries: { nickname: string; seconds: number }[]
    myNickname?: string
    /** 本人今日专注秒数，若传入则优先使用（避免与模拟数据混淆） */
    myTodaySeconds?: number
  }>(),
  { myNickname: '', myTodaySeconds: -1 }
)

const displayMySeconds = computed(() => {
  if (props.myTodaySeconds !== undefined && props.myTodaySeconds >= 0) return props.myTodaySeconds
  if (!props.myNickname) return -1
  const me = props.entries.find(e => e.nickname === props.myNickname)
  return me?.seconds ?? 0
})

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  return m > 0 ? `${m} 分钟` : '0 分钟'
}
</script>

<template>
  <div class="ranking-board">
    <h3 class="ranking-title">今日最长点灯人</h3>
    <p v-if="props.myNickname && displayMySeconds >= 0" class="ranking-my-summary">
      今日我的专注：<strong>{{ formatDuration(displayMySeconds) }}</strong>
    </p>
    <ul class="ranking-list">
      <li
        v-for="(e, i) in props.entries.slice(0, 5)"
        :key="`${e.nickname}-${i}`"
        class="ranking-item"
        :class="{ 'ranking-item--me': props.myNickname && e.nickname === props.myNickname }"
      >
        <span class="rank">{{ i + 1 }}</span>
        <span class="name">{{ e.nickname }}</span>
        <span v-if="e.seconds > 0" class="duration">{{ Math.floor(e.seconds / 60) }} 分</span>
      </li>
      <li v-if="props.entries.length === 0" class="ranking-empty">暂无数据</li>
    </ul>
  </div>
</template>

<style scoped>
.ranking-board {
  margin-top: 1.5rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  border: 1px solid rgba(232, 201, 122, 0.15);
}

.ranking-title {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 0.5rem;
}

.ranking-my-summary {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 0.5rem;
}

.ranking-my-summary strong {
  color: #e8c97a;
}

.ranking-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0;
  font-size: 0.9rem;
}

.rank {
  width: 1.2rem;
  color: #e8c97a;
  font-weight: 600;
}

.name {
  flex: 1;
  color: rgba(255, 255, 255, 0.85);
}

.ranking-item--me .name {
  color: #e8c97a;
  font-weight: 600;
}

.duration {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
}

.ranking-empty {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.85rem;
  padding: 0.5rem 0;
}
</style>
