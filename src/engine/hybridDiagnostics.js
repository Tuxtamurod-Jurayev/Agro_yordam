// Hybrid Diagnostics Engine: Bayesian seasonal weighting + exact dosage per 10L water & per ha
import { DISEASES, getDiseaseByKey } from '../data/diseases.js'

const SEASONAL_PRIORS = {
  // multiplier by month (1–12) for each disease key
  healthy: [1, 1, 1.1, 1.1, 1.0, 0.95, 0.95, 0.95, 1.0, 1.1, 1.1, 1],
  early_blight: [0.4, 0.4, 0.7, 1.0, 1.25, 1.35, 1.25, 1.3, 1.2, 0.85, 0.5, 0.4],
  leaf_spot: [0.4, 0.5, 0.8, 1.1, 1.3, 1.2, 1.1, 1.15, 1.25, 0.9, 0.55, 0.4],
  rust: [0.35, 0.45, 0.8, 1.25, 1.35, 1.15, 0.85, 0.9, 1.15, 0.95, 0.5, 0.35],
  powdery_mildew: [0.6, 0.65, 0.8, 1.05, 1.25, 1.3, 1.2, 1.25, 1.2, 0.95, 0.7, 0.6],
  bacterial_blight: [0.3, 0.35, 0.65, 1.0, 1.2, 1.35, 1.3, 1.2, 1.0, 0.7, 0.4, 0.3],
}

const CROP_SUSCEPTIBILITY = {
  tomato: { early_blight: 1.35, bacterial_blight: 1.2, leaf_spot: 1.15, powdery_mildew: 1.0, rust: 0.7, healthy: 1.0 },
  potato: { early_blight: 1.4, bacterial_blight: 1.15, leaf_spot: 1.1, powdery_mildew: 0.85, rust: 0.8, healthy: 1.0 },
  cucumber: { powdery_mildew: 1.4, leaf_spot: 1.2, bacterial_blight: 1.15, early_blight: 0.85, rust: 0.75, healthy: 1.0 },
  grape: { powdery_mildew: 1.45, leaf_spot: 1.15, rust: 0.7, early_blight: 0.9, bacterial_blight: 0.9, healthy: 1.0 },
  wheat: { rust: 1.5, powdery_mildew: 1.25, leaf_spot: 1.1, early_blight: 0.7, bacterial_blight: 0.75, healthy: 1.0 },
  apple: { powdery_mildew: 1.3, leaf_spot: 1.25, bacterial_blight: 1.2, rust: 1.1, early_blight: 0.75, healthy: 1.0 },
}

export const DOSAGE_GUIDE = {
  healthy: {
    product: 'Profilaktik biofungitsid (neem / Fitospiron)',
    per10L: '10 ml / 10 L suv',
    perHa: '1.0–1.5 L / ga',
    interval: '14 kunda 1 marta',
    waitingDays: 0,
  },
  early_blight: {
    product: 'Mis oksixlorid yoki Mankozeb',
    per10L: '30–40 g / 10 L suv',
    perHa: '2.0–2.5 kg / ga',
    interval: '7–10 kunda 1 marta',
    waitingDays: 14,
  },
  leaf_spot: {
    product: 'Bacillus subtilis yoki misli preparat',
    per10L: '25 ml / 10 L suv',
    perHa: '1.5–2.0 L / ga',
    interval: '7–10 kunda 1 marta',
    waitingDays: 7,
  },
  rust: {
    product: 'Triazol (Tebukonazol) yoki strobilurin',
    per10L: '10–12 ml / 10 L suv',
    perHa: '0.5–0.8 L / ga',
    interval: '10–14 kunda 1 marta',
    waitingDays: 21,
  },
  powdery_mildew: {
    product: 'Oltingugurt kukuni yoki kaliy bikarbonat',
    per10L: '40 g / 10 L suv',
    perHa: '3.0–4.0 kg / ga',
    interval: '7–10 kunda 1 marta',
    waitingDays: 7,
  },
  bacterial_blight: {
    product: 'Mis gidroksid (Kocide / Champ)',
    per10L: '25–30 g / 10 L suv',
    perHa: '1.8–2.2 kg / ga',
    interval: '5–7 kunda 1 marta',
    waitingDays: 10,
  },
}

/**
 * Applies Bayesian contextual weighting to an AI diagnosis based on crop type & month.
 * Returns top 3 ranked diagnoses with normalized probabilities + exact dosage guide.
 */
export function applyBayesianContext({
  primaryDiseaseKey,
  rawConfidence = 80,
  cropKey = 'tomato',
  month = new Date().getMonth() + 1,
}) {
  const mIdx = Math.max(0, Math.min(11, month - 1))
  const baseConf = Math.max(0.35, Math.min(0.95, Number(rawConfidence || 80) / 100))
  const remainingMass = 1 - baseConf
  const otherKeys = DISEASES.map((item) => item.key).filter((key) => key !== primaryDiseaseKey)

  const cropWeights = CROP_SUSCEPTIBILITY[cropKey] || CROP_SUSCEPTIBILITY.tomato

  const posteriorRaw = DISEASES.map((disease) => {
    const likelihood =
      disease.key === primaryDiseaseKey ? baseConf : remainingMass / otherKeys.length
    const seasonPrior = SEASONAL_PRIORS[disease.key]?.[mIdx] ?? 1.0
    const cropPrior = cropWeights[disease.key] ?? 1.0
    const score = likelihood * seasonPrior * cropPrior

    return {
      key: disease.key,
      name: disease.name,
      score,
      seasonPrior,
      cropPrior,
      palette: disease.palette,
      severity: disease.severity,
    }
  })

  const totalScore = posteriorRaw.reduce((sum, item) => sum + item.score, 0) || 1
  const ranked = posteriorRaw
    .map((item) => ({
      ...item,
      probability: Math.max(1, Math.min(99, Math.round((item.score / totalScore) * 100))),
    }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 3)

  const winner = getDiseaseByKey(primaryDiseaseKey)
  const dosage = DOSAGE_GUIDE[winner.key] || DOSAGE_GUIDE.healthy

  return {
    topMatches: ranked,
    dosage,
    contextNote: `Mavsumiy ehtimollik (${month}-oy) va ekin turiga qarab natija Bayesian koeffitsient bilan tekshirildi.`,
  }
}
