import { type Ref, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useWeatherStore } from '../stores/weather'

export type WhiteNoiseScene = 'library' | 'rain' | 'cafe' | 'forest'

export const SCENE_LABELS: Record<WhiteNoiseScene, string> = {
  library: '深夜图书馆',
  rain: '窗外雨声',
  cafe: '咖啡馆',
  forest: '森林清晨'
}

let audioContext: AudioContext | null = null
let gainNode: GainNode | null = null
let filterNode: BiquadFilterNode | null = null
let bufferSource: AudioBufferSourceNode | null = null
let rainGainNode: GainNode | null = null
let rainSource: AudioBufferSourceNode | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  }
  return audioContext
}

// 棕色噪音：温暖、低沉的图书馆感
function createBrownNoise(ctx: AudioContext, length = 2): AudioBuffer {
  const bufferSize = ctx.sampleRate * length
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    lastOut = (lastOut + 0.02 * white) / 1.02
    data[i] = lastOut * 3.5
  }
  return buffer
}

// 粉色噪音：更柔和，类似雨声
function createPinkNoise(ctx: AudioContext, length = 2): AudioBuffer {
  const bufferSize = ctx.sampleRate * length
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.96900 * b2 + white * 0.1538520
    b3 = 0.86650 * b3 + white * 0.3104856
    b4 = 0.55000 * b4 + white * 0.5329522
    data[i] = (b0 + b1 + b2 + b3 + b4) * 0.2
  }
  return buffer
}

// 雨声：高频滤波的粉色噪音 + 轻微调制
function createRainNoise(ctx: AudioContext, length = 2): AudioBuffer {
  const buffer = createPinkNoise(ctx, length)
  const data = buffer.getChannelData(0)!
  for (let i = 0; i < data.length; i++) {
    const v = data[i] ?? 0
    data[i] = v * (0.8 + 0.2 * Math.sin(i / 500) * Math.sin(i / 700))
  }
  return buffer
}

// 咖啡馆：中等低频 + 轻微沙沙感
function createCafeNoise(ctx: AudioContext, length = 2): AudioBuffer {
  const bufferSize = ctx.sampleRate * length
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    lastOut = (lastOut + 0.035 * white) / 1.035
    data[i] = lastOut * 2.2
  }
  return buffer
}

// 森林：低频为主，深沉
function createForestNoise(ctx: AudioContext, length = 2): AudioBuffer {
  const bufferSize = ctx.sampleRate * length
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    lastOut = (lastOut + 0.01 * white) / 1.01
    data[i] = lastOut * 4
  }
  return buffer
}

function createSceneBuffer(ctx: AudioContext, scene: WhiteNoiseScene): AudioBuffer {
  switch (scene) {
    case 'library':
      return createBrownNoise(ctx)
    case 'rain':
      return createRainNoise(ctx)
    case 'cafe':
      return createCafeNoise(ctx)
    case 'forest':
      return createForestNoise(ctx)
    default:
      return createBrownNoise(ctx)
  }
}

export const WHITE_NOISE_SCENES = Object.entries(SCENE_LABELS).map(([value, label]) => ({
  value: value as WhiteNoiseScene,
  label
}))

export function useWhiteNoise(
  isPlaying: Ref<boolean>,
  scene: Ref<WhiteNoiseScene> = ref('library')
) {
  const volume = ref(0.25)
  const isReady = ref(false)
  const weatherStore = useWeatherStore()
  const { isRaining } = storeToRefs(weatherStore)

  function startRainBlend() {
    const ctx = getAudioContext()
    if (!ctx || !gainNode || !isRaining.value) return
    stopRainBlend()
    rainGainNode = ctx.createGain()
    rainGainNode.gain.value = 0
    rainGainNode.connect(gainNode)
    const rainFilter = ctx.createBiquadFilter()
    rainFilter.type = 'lowpass'
    rainFilter.frequency.value = 3000
    rainFilter.connect(rainGainNode)
    const buffer = createRainNoise(ctx)
    rainSource = ctx.createBufferSource()
    rainSource.buffer = buffer
    rainSource.loop = true
    rainSource.connect(rainFilter)
    rainSource.start(0)
    const now = ctx.currentTime
    rainGainNode.gain.setValueAtTime(0, now)
    rainGainNode.gain.linearRampToValueAtTime(0.18, now + 1)
  }

  function stopRainBlend() {
    if (rainSource) {
      try { rainSource.stop() } catch { /* ok */ }
      rainSource = null
    }
    rainGainNode = null
  }

  function start() {
    const ctx = getAudioContext()
    if (!ctx) return

    gainNode = ctx.createGain()
    gainNode.gain.value = 0
    gainNode.connect(ctx.destination)

    let lastNode: AudioNode = gainNode
    const sceneVal = scene?.value ?? 'library'
    if (sceneVal === 'rain') {
      filterNode = ctx.createBiquadFilter()
      filterNode.type = 'lowpass'
      filterNode.frequency.value = 3000
      filterNode.Q.value = 0.5
      filterNode.connect(gainNode)
      lastNode = filterNode
    } else if (sceneVal === 'forest') {
      filterNode = ctx.createBiquadFilter()
      filterNode.type = 'lowpass'
      filterNode.frequency.value = 1500
      filterNode.Q.value = 0.3
      filterNode.connect(gainNode)
      lastNode = filterNode
    } else {
      filterNode = null
    }

    const buffer = createSceneBuffer(ctx, sceneVal)
    bufferSource = ctx.createBufferSource()
    bufferSource.buffer = buffer
    bufferSource.loop = true
    bufferSource.connect(lastNode)
    bufferSource.start(0)

    const now = ctx.currentTime
    gainNode.gain.setValueAtTime(0, now)
    gainNode.gain.linearRampToValueAtTime(volume.value, now + 1.5)
    isReady.value = true
    if (isRaining.value) startRainBlend()
  }

  function stop() {
    const ctx = getAudioContext()
    if (!ctx || !gainNode) return

    const targetGain = gainNode.gain
    const now = ctx.currentTime
    targetGain.linearRampToValueAtTime(0, now + 0.8)
    stopRainBlend()
    setTimeout(() => {
      if (bufferSource) {
        try { bufferSource.stop() } catch { /* already stopped */ }
        bufferSource = null
      }
      filterNode = null
      gainNode = null
      isReady.value = false
    }, 900)
  }

  watch(isRaining, (raining) => {
    if (!isPlaying.value) return
    if (raining) startRainBlend()
    else stopRainBlend()
  })

  watch(isPlaying, (playing) => {
    if (playing) start()
    else stop()
  }, { immediate: true })

  return { volume, isReady }
}
