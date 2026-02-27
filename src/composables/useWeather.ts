/**
 * 实时天气 API（Open-Meteo，免费无需 key）
 * 用于天气联动：下雨时显示雨滴、混入雨声
 */

import { onMounted } from 'vue'
import { useWeatherStore } from '../stores/weather'

// WMO 天气代码：61-67 为雨相关
const RAIN_CODES = [61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]

export function useWeather() {
  const store = useWeatherStore()

  const error = { value: null as string | null }

  async function fetchWeather() {
    store.setLoading(true)
    error.value = null

    return new Promise<{ lat: number; lon: number }>((resolve) => {
      if (!navigator.geolocation) {
        // 无定位权限时使用默认坐标（北京）
        resolve({ lat: 39.9042, lon: 116.4074 })
        return
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => resolve({ lat: 39.9042, lon: 116.4074 }),
        { timeout: 5000, maximumAge: 3600000 }
      )
    })
      .then(async ({ lat, lon }) => {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`
        const res = await fetch(url)
        if (!res.ok) throw new Error('Weather fetch failed')
        const data = await res.json()
        const code = data?.current?.weather_code ?? 0
        const temp = data?.current?.temperature_2m ?? null
        store.setWeather({
          isRaining: RAIN_CODES.includes(code),
          temp: typeof temp === 'number' ? Math.round(temp) : null,
          code
        })
      })
      .catch((e) => {
        error.value = e?.message ?? '获取天气失败'
        store.setWeather({ isRaining: false, temp: null, code: null })
      })
      .finally(() => {
        store.setLoading(false)
      })
  }

  onMounted(() => {
    fetchWeather()
  })

  return { error, refetch: fetchWeather }
}
