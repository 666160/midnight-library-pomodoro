<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import {
  getLightLevel,
  getLightLevelName,
  getProgressToNext
} from '../composables/useLightEvolution'
import {
  getHonorLevel,
  getConsecutiveDays,
  HONOR_LEVELS
} from '../composables/useLampKeeper'
import {
  getCrossZonePioneerBadge,
  getNightPoetBadge,
  getEarlyBirdBadge,
  getNightOwlBadge
} from '../composables/useBadges'
import { useLibraryStore } from '../stores/library'
import { useMessagesStore } from '../stores/messages'
import FocusHeatmap from '../components/FocusHeatmap.vue'
import WeatherIndicator from '../components/WeatherIndicator.vue'
import WeeklyReportCard from '../components/WeeklyReportCard.vue'
import AchievementPoster from '../components/AchievementPoster.vue'
import { exportLampLogAsJson, exportLampLogAsCsv } from '../composables/useExportLampLog'
import { useKeyboardShortcuts } from '../composables/useKeyboardShortcuts'

const router = useRouter()
const showWeeklyReport = ref(false)
const showAchievementPoster = ref(false)
const user = useUserStore()

const library = useLibraryStore()
const messages = useMessagesStore()

const lightLevel = computed(() => getLightLevel(user.totalFocusSeconds))
const lightLevelName = computed(() => getLightLevelName(lightLevel.value))
const progressToNext = computed(() => getProgressToNext(user.totalFocusSeconds))

const consecutiveDays = computed(() => getConsecutiveDays(user.lampLog))
const honorLevel = computed(() =>
  getHonorLevel(user.totalFocusSeconds, consecutiveDays.value)
)
const honorInfo = computed(() => HONOR_LEVELS.find(h => h.key === honorLevel.value))

const badgeCrossZone = computed(() =>
  getCrossZonePioneerBadge(
    user.studentZoneSeconds,
    user.proZoneSeconds,
    library.zoneSwitchCount
  )
)
const badgeNightPoet = computed(() =>
  getNightPoetBadge(messages.getTotalLikesByAuthor(user.nickname))
)
const badgeEarlyBird = computed(() =>
  getEarlyBirdBadge(user.earlyBirdUnlocked)
)
const badgeNightOwl = computed(() =>
  getNightOwlBadge(user.nightOwlUnlocked)
)

const lampEntries = computed(() => user.getLampLogForCalendar())
const hasData = computed(() => lampEntries.value.length > 0)

// 生成日历月份数据
const calendarDays = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPad = firstDay.getDay()
  const daysInMonth = lastDay.getDate()

  const days: { date: string; seconds: number; isCurrentMonth: boolean }[] = []

  for (let i = 0; i < startPad; i++) {
    const d = new Date(year, month, -startPad + i + 1)
    days.push({
      date: d.toISOString().slice(0, 10),
      seconds: user.lampLog[d.toISOString().slice(0, 10)] || 0,
      isCurrentMonth: false
    })
  }
  for (let i = 1; i <= daysInMonth; i++) {
    const date = `${year}-${(month + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`
    days.push({
      date,
      seconds: user.lampLog[date] || 0,
      isCurrentMonth: true
    })
  }
  return days
})

const monthLabel = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月`
})

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}小时${m}分`
  return `${m}分钟`
}

// Esc 关闭统计页弹窗
useKeyboardShortcuts({
  onEscape: () => {
    if (showWeeklyReport.value) showWeeklyReport.value = false
    else if (showAchievementPoster.value) showAchievementPoster.value = false
  }
})
</script>

<template>
  <div class="stats-view">
    <header class="stats-header">
      <button class="back-btn" @click="router.push('/library/student')">← 返回</button>
      <h1 class="stats-title">点灯日志</h1>
      <div class="stats-actions">
        <WeatherIndicator />
        <button class="report-btn" @click="showAchievementPoster = true">今日海报</button>
        <button class="report-btn" @click="showWeeklyReport = true">周报</button>
      </div>
    </header>

    <main class="stats-main">
      <section class="evolution-section">
        <h2>灯光进化</h2>
        <div class="evolution-card" :class="`evolution--${lightLevel}`">
          <div class="evolution-lamp">
            <div
              class="evolution-lamp__glow"
              :class="`evolution-lamp--${lightLevel}`"
            >
              <div v-if="lightLevel === 'stardust' || lightLevel === 'firefly'" class="evolution-particles">
                <span v-for="i in 6" :key="i" class="ep" :style="{ '--a': `${(i - 1) * 60}deg` }" />
              </div>
            </div>
          </div>
          <div class="evolution-info">
            <span class="evolution-name">{{ lightLevelName }}</span>
            <p class="evolution-total">
              累计专注 {{ formatDuration(user.totalFocusSeconds) }}
            </p>
            <div v-if="progressToNext" class="evolution-progress">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: `${progressToNext.percent}%` }"
                />
              </div>
              <span class="progress-label">
                距离 {{ progressToNext.nextLevelName }} 还差
                {{ Math.ceil(progressToNext.needHours - progressToNext.currentHours) }} 小时
              </span>
            </div>
            <p v-else class="evolution-max">已达最高等级</p>
          </div>
        </div>
      </section>

      <section class="honor-section">
        <h2>守灯人荣誉</h2>
        <div class="honor-card" :class="`honor--${honorLevel}`">
          <span class="honor-name">{{ honorInfo?.name ?? '微火' }}</span>
          <p class="honor-desc">{{ honorInfo?.desc }}</p>
          <p class="honor-stats">
            连续点灯 {{ consecutiveDays }} 天
            <template v-if="consecutiveDays < 30">
              · 距离守灯人还差 {{ 30 - consecutiveDays }} 天
            </template>
          </p>
        </div>
      </section>

      <section class="badges-section">
        <h2>勋章</h2>
        <div class="badges-grid">
          <div
            class="badge-item"
            :class="{ 'badge-item--unlocked': badgeCrossZone.unlocked }"
            :title="badgeCrossZone.desc"
          >
            <span class="badge-icon">{{ badgeCrossZone.unlocked ? '🏅' : '🔒' }}</span>
            <span class="badge-name">跨区先锋</span>
          </div>
          <div
            class="badge-item"
            :class="{ 'badge-item--unlocked': badgeNightPoet.unlocked }"
            :title="badgeNightPoet.desc"
          >
            <span class="badge-icon">{{ badgeNightPoet.unlocked ? '🏅' : '🔒' }}</span>
            <span class="badge-name">深夜诗人</span>
          </div>
          <div
            class="badge-item"
            :class="{ 'badge-item--unlocked': badgeEarlyBird.unlocked }"
            :title="badgeEarlyBird.desc"
          >
            <span class="badge-icon">{{ badgeEarlyBird.unlocked ? '🏅' : '🔒' }}</span>
            <span class="badge-name">早起鸟</span>
          </div>
          <div
            class="badge-item"
            :class="{ 'badge-item--unlocked': badgeNightOwl.unlocked }"
            :title="badgeNightOwl.desc"
          >
            <span class="badge-icon">{{ badgeNightOwl.unlocked ? '🏅' : '🔒' }}</span>
            <span class="badge-name">夜猫子</span>
          </div>
        </div>
      </section>

      <section class="identity-section">
        <h2>身份标签</h2>
        <div class="identity-tag">{{ user.identityTag }}</div>
        <p class="identity-desc">
          学生区 {{ Math.round(user.studentZoneSeconds / 60) }} 分钟 · 职场区 {{ Math.round(user.proZoneSeconds / 60) }} 分钟
        </p>
      </section>

      <section class="heatmap-section">
        <h2>专注热力图</h2>
        <p class="heatmap-desc">仿 GitHub 风格，灯光越亮表示当天专注越久</p>
        <FocusHeatmap :lamp-log="user.lampLog" :weeks="12" />
      </section>

      <section class="calendar-section">
        <h2>{{ monthLabel }}</h2>
        <div class="calendar-weekdays">
          <span v-for="d in weekDays" :key="d" class="weekday">{{ d }}</span>
        </div>
        <div class="calendar-grid">
          <div
            v-for="day in calendarDays"
            :key="day.date"
            class="cal-day"
            :class="{
              'cal-day--dim': !day.isCurrentMonth,
              'cal-day--lit': day.seconds > 0,
              'cal-day--today': day.date === new Date().toISOString().slice(0, 10)
            }"
          >
            <span class="cal-day-num">{{ new Date(day.date + 'T12:00:00').getDate() }}</span>
            <span v-if="day.seconds > 0" class="cal-day-duration">
              {{ formatDuration(day.seconds) }}
            </span>
          </div>
        </div>
      </section>

      <section v-if="hasData" class="log-list">
        <h2>记录明细</h2>
        <div
          v-for="e in [...lampEntries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10)"
          :key="e.date"
          class="log-item"
        >
          <span class="log-date">{{ e.date }}</span>
          <span class="log-duration">{{ formatDuration(e.seconds) }}</span>
        </div>
      </section>

      <section class="export-section">
        <h2>数据导出</h2>
        <p class="export-desc">备份点灯日志，便于留存或迁移</p>
        <div class="export-btns">
          <button class="export-btn" @click="exportLampLogAsJson(user.lampLog)">
            导出 JSON
          </button>
          <button class="export-btn" @click="exportLampLogAsCsv(user.lampLog)">
            导出 CSV
          </button>
        </div>
      </section>
    </main>

    <WeeklyReportCard
      :visible="showWeeklyReport"
      @close="showWeeklyReport = false"
    />

    <AchievementPoster
      :visible="showAchievementPoster"
      @close="showAchievementPoster = false"
    />
  </div>
</template>

<style scoped>
.stats-view {
  min-height: 100vh;
  background: linear-gradient(160deg, #1a1525 0%, #16122a 50%, #0f0d18 100%);
  color: #f0e6d8;
}

.stats-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 2rem;
  border-bottom: 1px solid rgba(232, 201, 122, 0.2);
}

.back-btn {
  background: transparent;
  border: 1px solid rgba(232, 201, 122, 0.3);
  color: #e8c97a;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
}

.back-btn:hover {
  background: rgba(232, 201, 122, 0.15);
}

.stats-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #e8c97a;
  margin: 0;
  flex: 1;
}

.stats-actions {
  display: flex;
  gap: 0.5rem;
}

.report-btn {
  padding: 0.5rem 1rem;
  background: rgba(232, 201, 122, 0.2);
  border: 1px solid rgba(232, 201, 122, 0.4);
  border-radius: 8px;
  color: #e8c97a;
  font-size: 0.9rem;
  cursor: pointer;
}

.report-btn:hover {
  background: rgba(232, 201, 122, 0.3);
}

.stats-main {
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem;
}

.evolution-section {
  margin-bottom: 2rem;
}

.evolution-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(232, 201, 122, 0.2);
  border-radius: 14px;
}

.evolution-lamp {
  flex-shrink: 0;
}

.evolution-lamp__glow {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  position: relative;
}

.evolution-lamp--faint {
  background: #a8a090;
  box-shadow:
    0 0 16px rgba(168, 160, 144, 0.5),
    inset 0 0 12px rgba(200, 195, 180, 0.3);
}

.evolution-lamp--amber {
  background: linear-gradient(135deg, #f0d890, #e8c97a);
  box-shadow:
    0 0 24px rgba(232, 201, 122, 0.7),
    inset 0 0 16px rgba(255, 248, 200, 0.4);
}

.evolution-lamp--firefly {
  background: linear-gradient(135deg, #8fc9b4 0%, #a8ddce 50%, #7abda8 100%);
  box-shadow:
    0 0 24px rgba(143, 201, 180, 0.7),
    inset 0 0 16px rgba(200, 240, 220, 0.4);
}

.evolution-lamp--stardust {
  background: linear-gradient(135deg, #b8d4e8, #d0e8f8);
  box-shadow:
    0 0 28px rgba(180, 210, 230, 0.8),
    inset 0 0 16px rgba(255, 255, 255, 0.5);
}

.evolution-particles {
  position: absolute;
  inset: -12px;
  pointer-events: none;
}

.evolution-particles .ep {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(200, 230, 255, 0.9);
  top: 50%;
  left: 50%;
  animation: ep-float 3s ease-in-out infinite;
  transform: translate(-50%, -50%) rotate(var(--a)) translateY(0);
}

.evolution-particles .ep:nth-child(1) { animation-delay: 0s; }
.evolution-particles .ep:nth-child(2) { animation-delay: 0.5s; }
.evolution-particles .ep:nth-child(3) { animation-delay: 1s; }
.evolution-particles .ep:nth-child(4) { animation-delay: 1.5s; }
.evolution-particles .ep:nth-child(5) { animation-delay: 2s; }
.evolution-particles .ep:nth-child(6) { animation-delay: 2.5s; }

@keyframes ep-float {
  0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) rotate(var(--a)) translateY(0) scale(0.8); }
  50% { opacity: 1; transform: translate(-50%, -50%) rotate(var(--a)) translateY(-14px) scale(1); }
}

.evolution-info {
  flex: 1;
}

.evolution-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #e8c97a;
  display: block;
  margin-bottom: 0.25rem;
}

.evolution-total {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 0.5rem;
}

.evolution-progress .progress-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.4rem;
}

.evolution-progress .progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #c9a85c, #e8c97a);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.progress-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.45);
}

.evolution-max {
  font-size: 0.85rem;
  color: #e8c97a;
  margin: 0;
}

.honor-section {
  margin-bottom: 2rem;
}

.honor-card {
  padding: 1rem 1.25rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(232, 201, 122, 0.2);
  border-radius: 12px;
}

.honor-card.honor--keeper {
  border-color: rgba(232, 201, 122, 0.5);
  background: rgba(232, 201, 122, 0.08);
}

.honor-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #e8c97a;
  display: block;
  margin-bottom: 0.25rem;
}

.honor-desc {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.honor-stats {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
  margin: 0.5rem 0 0;
}

.badges-section {
  margin-bottom: 2rem;
}

.badges-grid {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.badge-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  opacity: 0.6;
}

.badge-item--unlocked {
  opacity: 1;
  border-color: rgba(232, 201, 122, 0.5);
  background: rgba(232, 201, 122, 0.1);
}

.badge-icon {
  font-size: 1.2rem;
}

.badge-name {
  font-size: 0.9rem;
  color: #f0e6d8;
}

.identity-section {
  margin-bottom: 2rem;
}

.heatmap-section {
  margin-bottom: 2rem;
}

.heatmap-desc {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.45);
  margin: 0 0 0.5rem;
}

.export-section h2,
.honor-section h2,
.badges-section h2,
.identity-section h2,
.calendar-section h2,
.log-list h2,
.heatmap-section h2 {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 0.75rem;
}

.identity-tag {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: rgba(232, 201, 122, 0.2);
  border: 1px solid rgba(232, 201, 122, 0.4);
  border-radius: 10px;
  color: #e8c97a;
  font-weight: 600;
}

.identity-desc {
  margin: 0.5rem 0 0;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.5);
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 0.5rem;
}

.weekday {
  text-align: center;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.4);
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}

.cal-day {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(30, 30, 50, 0.5);
  border-radius: 8px;
  border: 1px solid transparent;
}

.cal-day--dim {
  opacity: 0.4;
}

.cal-day--lit {
  border-color: rgba(232, 201, 122, 0.5);
  background: rgba(232, 201, 122, 0.1);
}

.cal-day--today {
  border-color: #e8c97a;
  box-shadow: 0 0 12px rgba(232, 201, 122, 0.2);
}

.cal-day-num {
  font-size: 0.9rem;
  font-weight: 600;
}

.cal-day-duration {
  font-size: 0.65rem;
  color: #e8c97a;
  margin-top: 0.25rem;
}

.log-list {
  margin-top: 2rem;
}

.log-item {
  display: flex;
  justify-content: space-between;
  padding: 0.6rem 1rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.log-date {
  color: rgba(255, 255, 255, 0.8);
}

.log-duration {
  color: #e8c97a;
}

.export-section {
  margin-top: 2rem;
}

.export-desc {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 0.75rem;
}

.export-btns {
  display: flex;
  gap: 0.75rem;
}

.export-btn {
  padding: 0.5rem 1rem;
  background: rgba(232, 201, 122, 0.15);
  border: 1px solid rgba(232, 201, 122, 0.4);
  border-radius: 8px;
  color: #e8c97a;
  font-size: 0.9rem;
  cursor: pointer;
}

.export-btn:hover {
  background: rgba(232, 201, 122, 0.25);
}
</style>
