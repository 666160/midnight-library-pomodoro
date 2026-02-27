import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useWeatherStore = defineStore('weather', () => {
  const isRaining = ref(false)
  const isLoading = ref(true)
  const temperature = ref<number | null>(null)
  const weatherCode = ref<number | null>(null)

  function setWeather(data: { isRaining: boolean; temp: number | null; code: number | null }) {
    isRaining.value = data.isRaining
    temperature.value = data.temp
    weatherCode.value = data.code
  }

  function setLoading(v: boolean) {
    isLoading.value = v
  }

  return { isRaining, isLoading, temperature, weatherCode, setWeather, setLoading }
})
