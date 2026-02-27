import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export type Zone = 'student' | 'pro'

export interface SeatUser {
  id: string
  nickname: string
  status: string
  zone: Zone
  roomId: string
  seatIndex: number
  isHidden?: boolean
}

export interface Room {
  id: string
  name: string
  zone: Zone
  occupiedSeats: SeatUser[]
}

// 模拟数据：本地开发无后端时的占位
const GRID_SIZE = 8
const TOTAL_SEATS = GRID_SIZE * GRID_SIZE

const ZONE_SWITCH_KEY = 'midnight-library-zone-switch'

function loadZoneSwitchCount(): number {
  try {
    const raw = localStorage.getItem(ZONE_SWITCH_KEY)
    if (raw) return Math.max(0, parseInt(raw, 10))
  } catch { /* ignore */ }
  return 0
}

function generateMockRooms(zone: Zone): Room[] {
  const zoneName = zone === 'student' ? '学生' : '职场'
  return [
    { id: `${zone}-1`, name: `${zoneName}自习室 A`, zone, occupiedSeats: [] },
    { id: `${zone}-2`, name: `${zoneName}自习室 B`, zone, occupiedSeats: [] },
    { id: `${zone}-3`, name: `${zoneName}自习室 C`, zone, occupiedSeats: [] }
  ]
}

function generateMockOccupants(zone: Zone): SeatUser[] {
  const statuses = zone === 'student'
    ? ['考研复习中...', '背单词', '刷题中', '备考中...']
    : ['写Bug中...', '代码Review', '项目推进', '学习新技能']
  const count = Math.floor(Math.random() * 15) + 5
  const result: SeatUser[] = []
  const used = new Set<number>()
  for (let i = 0; i < count; i++) {
    let idx = Math.floor(Math.random() * TOTAL_SEATS)
    while (used.has(idx)) idx = (idx + 1) % TOTAL_SEATS
    used.add(idx)
    result.push({
      id: `mock-${zone}-${i}`,
      nickname: `同学${idx}`,
      status: statuses[i % statuses.length] ?? '专注中',
      zone,
      roomId: `${zone}-1`,
      seatIndex: idx,
      isHidden: false
    })
  }
  return result
}

export const useLibraryStore = defineStore('library', () => {
  const currentZone = ref<Zone>('student')
  const currentRoomId = ref<string>('student-1')
  const zoneSwitchCount = ref(loadZoneSwitchCount())
  const userSeatIndex = ref<number | null>(null)
  const userStatus = ref('专注中...')
  const isSeatHidden = ref(false)

  const studentRooms = ref<Room[]>(generateMockRooms('student'))
  const proRooms = ref<Room[]>(generateMockRooms('pro'))

  // 模拟在线用户
  const mockStudentOccupants = ref<SeatUser[]>(generateMockOccupants('student'))
  const mockProOccupants = ref<SeatUser[]>(generateMockOccupants('pro'))

  const currentRoom = computed(() => {
    const rooms = currentZone.value === 'student' ? studentRooms.value : proRooms.value
    return rooms.find(r => r.id === currentRoomId.value) ?? rooms[0]
  })

  const roomOccupants = computed(() => {
    return currentZone.value === 'student' ? mockStudentOccupants.value : mockProOccupants.value
  })

  // 当前房间的亮灯数（需结合用户自身状态，由调用方传入 isUserRunning）
  const currentRoomOccupants = computed(() =>
    roomOccupants.value.filter(o => o.roomId === currentRoomId.value && !o.isHidden)
  )

  const litCount = computed(() => currentRoomOccupants.value.length)

  function setZone(zone: Zone) {
    if (zone !== currentZone.value) {
      zoneSwitchCount.value++
    }
    currentZone.value = zone
    currentRoomId.value = `${zone}-1`
  }

  function setRoom(roomId: string) {
    currentRoomId.value = roomId
  }

  function occupySeat(seatIndex: number, status: string) {
    userSeatIndex.value = seatIndex
    userStatus.value = status
  }

  function leaveSeat() {
    userSeatIndex.value = null
  }

  function toggleSeatHidden() {
    isSeatHidden.value = !isSeatHidden.value
  }

  watch(zoneSwitchCount, (v) => {
    try {
      localStorage.setItem(ZONE_SWITCH_KEY, String(v))
    } catch { /* ignore */ }
  }, { immediate: true })

  return {
    currentZone,
    currentRoomId,
    currentRoom,
    userSeatIndex,
    userStatus,
    isSeatHidden,
    studentRooms,
    proRooms,
    roomOccupants,
    litCount,
    zoneSwitchCount,
    setZone,
    setRoom,
    occupySeat,
    leaveSeat,
    toggleSeatHidden,
    GRID_SIZE,
    TOTAL_SEATS
  }
})
