<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AchievementPoster from '../components/AchievementPoster.vue'
import LibrarySeat from '../components/LibrarySeat.vue'
import TimerDisplay from '../components/TimerDisplay.vue'
import SeatTooltip from '../components/SeatTooltip.vue'
import RankingBoard from '../components/RankingBoard.vue'
import MessageInputModal from '../components/MessageInputModal.vue'
import MessageBoard from '../components/MessageBoard.vue'
import MoodPicker from '../components/MoodPicker.vue'
import TodoList from '../components/TodoList.vue'
import WeatherIndicator from '../components/WeatherIndicator.vue'
import SettingsModal from '../components/SettingsModal.vue'
import { useLibraryStore } from '../stores/library'
import { useMessagesStore } from '../stores/messages'
import { useTodosStore } from '../stores/todos'
import { useMoodStore } from '../stores/mood'
import { useTimerStore } from '../stores/timer'
import { useUserStore } from '../stores/user'
import { WHITE_NOISE_SCENES, type WhiteNoiseScene } from '../composables/useWhiteNoise'
import { getLightLevel } from '../composables/useLightEvolution'
import { useKeyboardShortcuts } from '../composables/useKeyboardShortcuts'
import { useTomatoNotification } from '../composables/useTomatoNotification'

const route = useRoute()
const { notifyWorkComplete, notifyBreakComplete } = useTomatoNotification()
const router = useRouter()
const lib = useLibraryStore()
const timerStore = useTimerStore()
const user = useUserStore()
const messagesStore = useMessagesStore()
const todosStore = useTodosStore()
const moodStore = useMoodStore()

const showTooltip = ref(false)
const tooltipUser = ref<import('../stores/library').SeatUser | null>(null)
const tooltipPos = ref({ x: 0, y: 0 })

const zone = computed(() => (route.meta.zone as 'student' | 'pro') ?? 'student')
const rooms = computed(() =>
  zone.value === 'student' ? lib.studentRooms : lib.proRooms
)

// 今日排行榜：本人真实数据 + 模拟同路人，按时长降序
const todayRankingEntries = computed(() => {
  const today = new Date().toISOString().slice(0, 10)
  const mySeconds = user.lampLog[today] ?? 0
  const mock = [
    { nickname: '夜读人', seconds: mySeconds + 2000 },
    { nickname: '考研er', seconds: mySeconds + 1000 }
  ]
  const all = [{ nickname: user.nickname, seconds: mySeconds }, ...mock]
  return all.sort((a, b) => b.seconds - a.seconds).slice(0, 5)
})

// 当前房间亮灯数（与座位图逻辑一致：同房间的人 + 自己若在专注且未隐藏）
const displayLitCount = computed(() => {
  const others = lib.roomOccupants.filter(
    o => o.roomId === lib.currentRoomId && !o.isHidden
  ).length
  const me = timerStore.isRunning && !lib.isSeatHidden ? 1 : 0
  return others + me
})

// 当前用户的灯光等级（勋章进化）
const userLightLevel = computed(() =>
  getLightLevel(user.totalFocusSeconds)
)

// 座位占用映射：seatIndex -> occupant
const seatMap = computed(() => {
  const map: Map<number, import('../stores/library').SeatUser> = new Map()
  for (const o of lib.roomOccupants) {
    if (o.roomId === lib.currentRoomId) map.set(o.seatIndex, o)
  }
  return map
})

function goToZone(z: 'student' | 'pro') {
  router.push({ path: `/library/${z}` })
}

function handleMouseMove(e: MouseEvent) {
  if (showTooltip.value && tooltipUser.value) {
    tooltipPos.value = { x: e.clientX + 16, y: e.clientY + 16 }
  }
}

// 完成一个番茄钟后的结算弹窗
const showSettleModal = ref(false)
const showMessageModal = ref(false)
const showMoodModal = ref(false)
const justCompletedWork = ref(false)

// 当前房间的寄语列表（公告板轮播）
const roomMessages = computed(() =>
  messagesStore.getMessagesForRoom(lib.currentRoomId)
)

// 监听完成事件（简化：通过 completedCount 变化判断）
let lastCompleted = timerStore.completedCount
watch(() => timerStore.completedCount, (n) => {
  if (n > lastCompleted) {
    lastCompleted = n
    timerStore.onWorkComplete()
    user.checkTimeBasedBadges()
    notifyWorkComplete()

    // 温情反馈：若有待展示的咖啡，先弹出
    const coffee = user.consumePendingCoffee()
    if (coffee) {
      setTimeout(() => {
        alert('刚才有位同路人为你递了一杯咖啡，继续加油。')
      }, 300)
    }

    justCompletedWork.value = true
    showSettleModal.value = true
  }
})

// 休息结束通知
let prevMode = timerStore.mode
watch(() => timerStore.mode, (mode) => {
  if (prevMode === 'break' && mode === 'work') {
    notifyBreakComplete()
  }
  prevMode = mode
})

// 无声咖啡：送给房间内的人。MVP 模拟「对方也回赠你」，下次专注结束时可见温情反馈
function closeCoffeeModal() {
  showSettleModal.value = false
  justCompletedWork.value = false
  // 接着弹出深夜寄语输入框
  showMessageModal.value = true
}

function sendCoffee() {
  const recipients = lib.roomOccupants.filter(o => !o.isHidden)
  const to = recipients[Math.floor(Math.random() * recipients.length)] ?? { nickname: '同学' }
  user.receiveCoffee(to.nickname)
  closeCoffeeModal()
}

function skipCoffee() {
  closeCoffeeModal()
}

// 深夜寄语
function submitMessage(content: string) {
  messagesStore.addMessage(lib.currentRoomId, content, user.nickname)
  showMessageModal.value = false
  showMoodModal.value = true
}

function skipMessage() {
  showMessageModal.value = false
  showMoodModal.value = true
}

// 专注心情
function selectMood(mood: import('../stores/mood').FocusMood) {
  moodStore.setMood(new Date().toISOString().slice(0, 10), mood)
  showMoodModal.value = false
  showPosterModal.value = true  // 记录心情后顺势邀请生成海报
}

function skipMood() {
  showMoodModal.value = false
}

const showPosterModal = ref(false)
const showSettingsModal = ref(false)

function likeMessage(id: string) {
  messagesStore.likeMessage(id)
}

// 键盘快捷键：Space 开始/暂停，Esc 关闭弹窗
function handleEscape() {
  if (showSettleModal.value) {
    closeCoffeeModal()
  } else if (showMessageModal.value) {
    showMessageModal.value = false
  } else if (showMoodModal.value) {
    skipMood()
  } else if (showPosterModal.value) {
    showPosterModal.value = false
  } else if (showSettingsModal.value) {
    showSettingsModal.value = false
  }
}

useKeyboardShortcuts({
  onSpace: () => {
    if (timerStore.isRunning) timerStore.pause()
    else timerStore.start()
  },
  onEscape: handleEscape
})
</script>

<template>
  <div
    class="library-view"
    :class="`library-view--${zone}`"
    @mousemove="handleMouseMove"
  >
    <header class="library-header">
      <h1 class="library-title">深夜图书馆</h1>
      <div class="library-header-right">
        <WeatherIndicator />
        <button class="nickname-trigger" @click="showSettingsModal = true" :title="`当前：${user.nickname}`">
          {{ user.nickname }}
        </button>
        <nav class="library-nav">
        <button
          class="nav-btn"
          :class="{ 'nav-btn--active': zone === 'student' }"
          @click="goToZone('student')"
        >
          学生楼层
        </button>
        <button
          class="nav-btn"
          :class="{ 'nav-btn--active': zone === 'pro' }"
          @click="goToZone('pro')"
        >
          职场楼层
        </button>
        <router-link to="/stats" class="nav-link">统计</router-link>
        </nav>
      </div>
    </header>

    <main class="library-main">
      <aside class="library-sidebar">
        <div class="room-list">
          <div
            v-for="r in rooms"
            :key="r.id"
            class="room-item"
            :class="{ 'room-item--active': r.id === lib.currentRoomId }"
            @click="lib.setRoom(r.id)"
          >
            {{ r.name }}
          </div>
        </div>
        <div class="lit-count">
          <span class="lit-dot" />
          {{ displayLitCount }} 盏灯亮着
        </div>
        <MessageBoard
          :messages="roomMessages"
          @like="likeMessage"
        />
        <RankingBoard
          :zone="zone"
          :entries="todayRankingEntries"
          :my-nickname="user.nickname"
          :my-today-seconds="user.lampLog[new Date().toISOString().slice(0, 10)] ?? 0"
        />
      </aside>

      <div class="library-content">
        <div class="seat-grid">
          <LibrarySeat
            v-for="i in lib.TOTAL_SEATS"
            :key="i"
            :index="i - 1"
            :occupant="seatMap.get(i - 1)"
            :is-me="lib.userSeatIndex === i - 1"
            :is-lit="
              (lib.userSeatIndex === i - 1 && timerStore.isRunning && !lib.isSeatHidden) ||
              (seatMap.get(i - 1) != null && !seatMap.get(i - 1)!.isHidden)
            "
            :light-level="lib.userSeatIndex === i - 1 ? userLightLevel : undefined"
            :is-flash-warning="lib.userSeatIndex === i - 1 && timerStore.flipModeWarning"
            v-model:show-tooltip="showTooltip"
            v-model:tooltip-user="tooltipUser"
          />
        </div>

        <div class="timer-section">
          <TimerDisplay
            :formatted-time="timerStore.formattedTime"
            :mode="timerStore.mode"
            :is-running="timerStore.isRunning"
            :progress-percent="timerStore.progressPercent"
            :is-strict-violation="timerStore.isStrictViolation"
            :is-flash-warning="timerStore.flipModeWarning"
            @start="timerStore.start()"
            @pause="timerStore.pause()"
          />
          <TodoList />
          <div class="white-noise-selector">
            <span class="selector-label">白噪音</span>
            <select
              :value="user.whiteNoiseScene"
              class="scene-select"
              :disabled="timerStore.isRunning"
              @change="user.setWhiteNoiseScene(($event.target as HTMLSelectElement).value as WhiteNoiseScene)"
            >
              <option
                v-for="s in WHITE_NOISE_SCENES"
                :key="s.value"
                :value="s.value"
              >
                {{ s.label }}
              </option>
            </select>
          </div>
          <label class="hide-seat-label">
            <input v-model="lib.isSeatHidden" type="checkbox" />
            隐藏我的座位
          </label>
          <label class="hide-seat-label">
            <input
              type="checkbox"
              :checked="user.flipModeEnabled"
              @change="user.setFlipModeEnabled(($event.target as HTMLInputElement).checked)"
            />
            翻转防作弊（离开/拿起 10s 报警，30s 断灯）
          </label>
        </div>
      </div>
    </main>

    <Teleport to="body">
      <SeatTooltip
        v-if="showTooltip && tooltipUser"
        :user="tooltipUser"
        :x="tooltipPos.x"
        :y="tooltipPos.y"
      />
    </Teleport>

    <!-- 深夜寄语输入弹窗 -->
    <MessageInputModal
      :visible="showMessageModal"
      :room-id="lib.currentRoomId"
      @submit="submitMessage"
      @skip="skipMessage"
    />

    <!-- 专注心情记录 -->
    <MoodPicker
      :visible="showMoodModal"
      @select="selectMood"
      @skip="skipMood"
    />

    <!-- 今日成就海报（记录心情后弹出，或从统计页进入） -->
    <AchievementPoster
      :visible="showPosterModal"
      @close="showPosterModal = false"
    />

    <SettingsModal
      :visible="showSettingsModal"
      :nickname="user.nickname"
      :work-minutes="user.workDurationMinutes"
      :break-minutes="user.breakDurationMinutes"
      :white-noise-scene="user.whiteNoiseScene"
      :flip-mode-enabled="user.flipModeEnabled"
      @close="showSettingsModal = false"
      @save="(d) => {
        user.setNickname(d.nickname)
        user.setTimerDuration(d.workMinutes, d.breakMinutes)
        user.setWhiteNoiseScene(d.whiteNoiseScene)
        user.setFlipModeEnabled(d.flipModeEnabled)
      }"
    />

    <!-- 结算弹窗 -->
    <Teleport to="body">
      <div v-if="showSettleModal" class="modal-overlay" @click.self="closeCoffeeModal">
        <div class="modal-settle">
          <p class="settle-text">
            你的坚持亮起了一盏灯
            <template v-if="todosStore.getNewlyCompletedCount() > 0">
              ，并击碎了 {{ todosStore.getNewlyCompletedCount() }} 个困难
            </template>
            。
          </p>
          <p class="settle-question">要为房间里奋斗的人送杯咖啡吗？</p>
          <div class="settle-actions">
            <button class="btn-primary" @click="sendCoffee">
              送一杯
            </button>
            <button class="btn-secondary" @click="skipCoffee">跳过</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.library-view {
  min-height: 100vh;
  background: linear-gradient(160deg, #1a1525 0%, #16122a 50%, #0f0d18 100%);
  color: #f0e6d8;
}

.library-view--pro {
  background: linear-gradient(160deg, #151a25 0%, #12162a 50%, #0d0f18 100%);
}

.library-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  border-bottom: 1px solid rgba(232, 201, 122, 0.2);
}

.library-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #e8c97a;
  margin: 0;
}

.library-header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nickname-trigger {
  padding: 0.35rem 0.6rem;
  background: transparent;
  border: 1px solid rgba(232, 201, 122, 0.25);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.85rem;
  cursor: pointer;
}

.nickname-trigger:hover {
  background: rgba(232, 201, 122, 0.1);
  border-color: rgba(232, 201, 122, 0.4);
}

.library-nav {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.nav-btn {
  padding: 0.5rem 1rem;
  background: transparent;
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 8px;
  color: #e8c97a;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.nav-btn:hover,
.nav-btn--active {
  background: rgba(232, 201, 122, 0.15);
}

.nav-link {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-size: 0.9rem;
  padding: 0.5rem 1rem;
}

.nav-link:hover {
  color: #e8c97a;
}

.library-main {
  display: flex;
  padding: 1.5rem;
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.library-sidebar {
  width: 180px;
  flex-shrink: 0;
}

.room-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.room-item {
  padding: 0.6rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.03);
  transition: background 0.2s;
}

.room-item:hover,
.room-item--active {
  background: rgba(232, 201, 122, 0.15);
}

.lit-count {
  margin-top: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
}

.lit-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e8c97a;
  box-shadow: 0 0 8px rgba(232, 201, 122, 0.6);
}

.library-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

.seat-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 8px;
  max-width: 360px;
}

.timer-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.white-noise-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.selector-label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
}

.scene-select {
  padding: 0.4rem 0.6rem;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(232, 201, 122, 0.25);
  border-radius: 6px;
  color: #f0e6d8;
  font-size: 0.85rem;
  cursor: pointer;
}

.scene-select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.scene-select option {
  background: #1a1525;
  color: #f0e6d8;
}

.hide-seat-label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-settle {
  background: linear-gradient(180deg, #1f1a2e, #16122a);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 16px;
  padding: 2rem;
  max-width: 360px;
}

.settle-text {
  font-size: 1.1rem;
  margin: 0 0 0.5rem;
  color: #f0e6d8;
}

.settle-question {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 1.5rem;
}

.settle-actions {
  display: flex;
  gap: 0.75rem;
}

.btn-primary {
  flex: 1;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #c9a85c, #b8964a);
  border: none;
  border-radius: 10px;
  color: #1a1625;
  font-weight: 600;
  cursor: pointer;
}

.btn-secondary {
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: #f0e6d8;
  cursor: pointer;
}
</style>
