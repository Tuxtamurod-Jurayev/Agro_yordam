import axios from 'axios'
import { getDiseaseByKey } from '../data/diseases'
import { toApiUrl } from './runtime'

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export async function analyzePlantImage(imageSrc, token) {
  try {
    const headers = token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined

    const { data } = await axios.post(
      toApiUrl('/api/analyze-plant'),
      { imageSrc },
      {
        headers,
        timeout: 60000,
      },
    )

    const disease = getDiseaseByKey(data.diseaseKey ?? 'healthy')

    return {
      diseaseKey: disease.key,
      diseaseName: disease.name,
      confidence: clamp(Math.round(Number(data.confidence ?? 80)), 1, 99),
      summary: data.summary ?? `${disease.name} bo'yicha AI natijasi qaytdi.`,
      indicators: Array.isArray(data.indicators) && data.indicators.length
        ? data.indicators
        : ['Online AI orqali tahlil qilindi'],
      disease,
      source: data.source ?? 'plantnet',
      model: data.model ?? 'online-ai',
      cacheHit: Boolean(data.cacheHit),
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiError = new Error(
        error.response?.data?.error ||
          (error.code === 'ECONNABORTED'
            ? "AI tahlili vaqti tugadi. Iltimos, qayta urinib ko'ring."
            : error.message || "AI serveriga ulanib bo'lmadi."),
      )
      apiError.code = error.response?.data?.code || error.code
      throw apiError
    }

    throw new Error(error instanceof Error ? error.message : "AI serveriga ulanib bo'lmadi.")
  }
}
