// Live 7-day weather via Open-Meteo (free, no API key) with IndexedDB offline caching
import { getRegionByKey } from '../engine/agronomyEngine'
import { cacheGet, cacheSet } from './offlineStore'

function buildFallbackWeather(region) {
  const now = new Date()
  const month = now.getMonth() + 1
  const baseTemp = month >= 6 && month <= 8 ? 31 : month >= 4 && month <= 5 ? 23 : month >= 9 && month <= 10 ? 21 : 12

  const forecast = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(now.getDate() + i)
    const offset = [0, 1, -2, -1, 2, 1, 0][i]
    const rainProb = [18, 65, 42, 15, 10, 24, 58][i]
    const humidity = rainProb >= 55 ? 81 : 56 + (i % 3) * 6
    const tempMean = baseTemp + offset
    return {
      date: date.toISOString().slice(0, 10),
      tempMax: tempMean + 5,
      tempMin: tempMean - 5,
      tempMean,
      humidity,
      rainProb,
      rainMm: rainProb >= 60 ? 6.5 : 0,
      windSpeed: Number((2.2 + (i % 4) * 0.7).toFixed(1)),
    }
  })

  return {
    regionKey: region.key,
    regionName: region.name,
    source: 'offline-estimate',
    updatedAt: new Date().toISOString(),
    current: {
      temp: forecast[0].tempMean,
      humidity: forecast[0].humidity,
      windSpeed: forecast[0].windSpeed,
      rainProb: forecast[0].rainProb,
      condition: forecast[0].rainProb >= 60 ? "Yomg'ir ehtimoli" : 'Ochiq havo',
    },
    forecast,
  }
}

function weatherCodeLabel(code) {
  if (code === 0) return 'Ochiq quyoshli'
  if (code <= 3) return 'Qisman bulutli'
  if (code <= 48) return 'Tumanli'
  if (code <= 67) return "Yomg'irli"
  if (code <= 77) return 'Qorli'
  if (code <= 82) return 'Jala ehtimoli'
  return "Momaqaldiroq"
}

export async function fetchWeatherForRegion(regionKey = 'toshkent') {
  const region = getRegionByKey(regionKey)
  const cacheKey = `weather_${region.key}`

  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.searchParams.set('latitude', String(region.lat))
    url.searchParams.set('longitude', String(region.lon))
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code')
    url.searchParams.set(
      'daily',
      'temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,relative_humidity_2m_mean,wind_speed_10m_max',
    )
    url.searchParams.set('timezone', 'Asia/Tashkent')

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 7000)
    const response = await fetch(url.toString(), { signal: controller.signal })
    clearTimeout(timer)

    if (!response.ok) {
      throw new Error('Ob-havo API javob bermadi')
    }

    const data = await response.json()
    const daily = data.daily || {}
    const forecast = (daily.time || []).slice(0, 7).map((date, idx) => {
      const tempMax = Number(daily.temperature_2m_max?.[idx] ?? 25)
      const tempMin = Number(daily.temperature_2m_min?.[idx] ?? 15)
      return {
        date,
        tempMax,
        tempMin,
        tempMean: Number(((tempMax + tempMin) / 2).toFixed(1)),
        humidity: Number(daily.relative_humidity_2m_mean?.[idx] ?? data.current?.relative_humidity_2m ?? 55),
        rainProb: Number(daily.precipitation_probability_max?.[idx] ?? 0),
        rainMm: Number(daily.precipitation_sum?.[idx] ?? 0),
        windSpeed: Number(daily.wind_speed_10m_max?.[idx] ?? data.current?.wind_speed_10m ?? 2.5),
      }
    })

    const payload = {
      regionKey: region.key,
      regionName: region.name,
      source: 'open-meteo',
      updatedAt: new Date().toISOString(),
      current: {
        temp: Math.round(Number(data.current?.temperature_2m ?? forecast[0]?.tempMean ?? 22)),
        humidity: Math.round(Number(data.current?.relative_humidity_2m ?? forecast[0]?.humidity ?? 55)),
        windSpeed: Number((Number(data.current?.wind_speed_10m ?? 2.5) / 3.6).toFixed(1)),
        rainProb: forecast[0]?.rainProb ?? 0,
        condition: weatherCodeLabel(Number(data.current?.weather_code ?? 0)),
      },
      forecast,
    }

    await cacheSet(cacheKey, payload)
    return payload
  } catch {
    const cached = await cacheGet(cacheKey)
    if (cached) {
      return { ...cached, source: 'cached' }
    }
    return buildFallbackWeather(region)
  }
}
