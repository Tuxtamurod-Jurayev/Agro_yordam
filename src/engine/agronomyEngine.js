// Agronomy Engine: ET0 (Hargreaves-Samani), ETc irrigation scheduling, Risk Scoring & Dynamic Calendar

export const UZBEKISTAN_REGIONS = [
  { key: 'toshkent', name: 'Toshkent', lat: 41.2995, lon: 69.2401 },
  { key: 'samarqand', name: 'Samarqand', lat: 39.6542, lon: 66.9597 },
  { key: 'fargona', name: "Farg'ona", lat: 40.3864, lon: 71.7864 },
  { key: 'andijon', name: 'Andijon', lat: 40.7821, lon: 72.3442 },
  { key: 'namangan', name: 'Namangan', lat: 41.0011, lon: 71.6726 },
  { key: 'buxoro', name: 'Buxoro', lat: 39.7747, lon: 64.4286 },
  { key: 'xorazm', name: 'Xorazm (Urganch)', lat: 41.5534, lon: 60.6317 },
  { key: 'qashqadaryo', name: 'Qashqadaryo (Qarshi)', lat: 38.8606, lon: 65.7891 },
  { key: 'surxondaryo', name: 'Surxondaryo (Termiz)', lat: 37.2242, lon: 67.2783 },
  { key: 'navoiy', name: 'Navoiy', lat: 40.0844, lon: 65.3792 },
  { key: 'jizzax', name: 'Jizzax', lat: 40.1158, lon: 67.8422 },
  { key: 'sirdaryo', name: 'Sirdaryo (Guliston)', lat: 40.4897, lon: 68.7842 },
  { key: 'qoraqalpogiston', name: "Qoraqalpog'iston (Nukus)", lat: 42.4602, lon: 59.6166 },
]

export const CROP_PROFILES = {
  tomato: {
    key: 'tomato',
    name: 'Pomidor',
    kc: { unish: 0.45, vegetatsiya: 0.8, gullash: 1.15, pishish: 0.85 },
    optimalTemp: [18, 28],
    flowRateMmPerHour: 6.0,
    yieldPerHaKg: 38000,
    marketPricePerKg: 5500,
  },
  potato: {
    key: 'potato',
    name: 'Kartoshka',
    kc: { unish: 0.5, vegetatsiya: 0.85, gullash: 1.15, pishish: 0.75 },
    optimalTemp: [15, 24],
    flowRateMmPerHour: 5.5,
    yieldPerHaKg: 26000,
    marketPricePerKg: 4200,
  },
  cucumber: {
    key: 'cucumber',
    name: 'Bodring',
    kc: { unish: 0.5, vegetatsiya: 0.75, gullash: 1.0, pishish: 0.8 },
    optimalTemp: [20, 30],
    flowRateMmPerHour: 6.5,
    yieldPerHaKg: 32000,
    marketPricePerKg: 6000,
  },
  grape: {
    key: 'grape',
    name: 'Uzum',
    kc: { unish: 0.3, vegetatsiya: 0.65, gullash: 0.85, pishish: 0.6 },
    optimalTemp: [18, 32],
    flowRateMmPerHour: 5.0,
    yieldPerHaKg: 18000,
    marketPricePerKg: 8500,
  },
  wheat: {
    key: 'wheat',
    name: "Bug'doy",
    kc: { unish: 0.35, vegetatsiya: 0.85, gullash: 1.15, pishish: 0.45 },
    optimalTemp: [12, 24],
    flowRateMmPerHour: 4.5,
    yieldPerHaKg: 6200,
    marketPricePerKg: 3800,
  },
  apple: {
    key: 'apple',
    name: 'Olma',
    kc: { unish: 0.45, vegetatsiya: 0.75, gullash: 0.95, pishish: 0.7 },
    optimalTemp: [14, 26],
    flowRateMmPerHour: 5.0,
    yieldPerHaKg: 22000,
    marketPricePerKg: 9000,
  },
}

export const GROWTH_STAGES = [
  { key: 'unish', label: 'Unish' },
  { key: 'vegetatsiya', label: 'Vegetatsiya' },
  { key: 'gullash', label: 'Gullash' },
  { key: 'pishish', label: 'Pishish' },
]

export function getRegionByKey(key) {
  return UZBEKISTAN_REGIONS.find((region) => region.key === key) || UZBEKISTAN_REGIONS[0]
}

export function getCropByKey(key) {
  return CROP_PROFILES[key] || CROP_PROFILES.tomato
}

function dayOfYear(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  const start = new Date(Date.UTC(date.getUTCFullYear(), 0, 0))
  return Math.max(1, Math.min(365, Math.floor((date - start) / 86400000)))
}

/**
 * Simplified Hargreaves-Samani extraterrestrial radiation Ra (MJ/m2/day -> mm/day equivalent)
 */
function calculateRaMmPerDay(latitudeDeg, date = new Date()) {
  const latRad = (latitudeDeg * Math.PI) / 180
  const j = dayOfYear(date)
  const dr = 1 + 0.033 * Math.cos((2 * Math.PI * j) / 365)
  const delta = 0.409 * Math.sin((2 * Math.PI * j) / 365 - 1.39)
  const omegaArg = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(delta)))
  const omegaS = Math.acos(omegaArg)
  const gsc = 0.082
  const raMJ =
    ((24 * 60) / Math.PI) *
    gsc *
    dr *
    (omegaS * Math.sin(latRad) * Math.sin(delta) +
      Math.cos(latRad) * Math.cos(delta) * Math.sin(omegaS))

  // Convert MJ/m2/day to evaporation equivalent mm/day (divide by latent heat 2.45)
  return Math.max(1.2, raMJ / 2.45)
}

/**
 * Magnus-Tetens dew point approximation (°C)
 */
export function calculateDewPoint(tempC, humidityPct) {
  const rh = Math.max(5, Math.min(100, Number(humidityPct || 50)))
  const a = 17.27
  const b = 237.7
  const alpha = (a * tempC) / (b + tempC) + Math.log(rh / 100)
  return Number(((b * alpha) / (a - alpha)).toFixed(1))
}

/**
 * ET0 (mm/day) using Hargreaves-Samani adjusted softly by humidity & wind
 */
export function calculateET0({ tempMax, tempMin, tempMean, humidity = 50, windSpeed = 2.5, lat = 41.3, date = new Date() }) {
  const tMax = Number(tempMax ?? tempMean + 4)
  const tMin = Number(tempMin ?? tempMean - 4)
  const tMean = Number(tempMean ?? (tMax + tMin) / 2)
  const range = Math.max(1, tMax - tMin)
  const ra = calculateRaMmPerDay(lat, date)

  const hargreaves = 0.0023 * (tMean + 17.8) * Math.sqrt(range) * ra
  const humidityFactor = 1 + (55 - Math.min(95, Math.max(15, Number(humidity)))) * 0.004
  const windFactor = 1 + Math.max(0, Number(windSpeed) - 2) * 0.04

  return Number(Math.max(0.8, Math.min(12, hargreaves * humidityFactor * windFactor)).toFixed(2))
}

/**
 * ETc = ET0 * Kc -> converts to simple field recommendation
 */
export function calculateIrrigationPlan({
  weatherDay,
  cropKey = 'tomato',
  stage = 'gullash',
  lat = 41.3,
  soilMoisture = 62,
}) {
  const crop = getCropByKey(cropKey)
  const kc = crop.kc[stage] ?? crop.kc.gullash
  const et0 = calculateET0({
    tempMax: weatherDay?.tempMax ?? 26,
    tempMin: weatherDay?.tempMin ?? 14,
    tempMean: weatherDay?.tempMean ?? 20,
    humidity: weatherDay?.humidity ?? 52,
    windSpeed: weatherDay?.windSpeed ?? 3,
    lat,
    date: weatherDay?.date ? new Date(weatherDay.date) : new Date(),
  })

  const etc = Number((et0 * kc).toFixed(2))
  const rainProb = Number(weatherDay?.rainProb ?? 0)
  const rainMm = Number(weatherDay?.rainMm ?? 0)

  if (rainProb > 60 || rainMm >= 5) {
    return {
      et0,
      kc,
      etc,
      action: 'delay',
      minutes: 0,
      litersPerSqm: 0,
      rainProb,
      headline: "Sug'orish ertaga surildi",
      detail: `24 soatda yog'ingarchilik ehtimoli ${rainProb}%. Ortiqcha namlik zamburug' xavfini oshiradi.`,
      shortAction: "Bugun sug'orish shart emas",
    }
  }

  const netNeedMm = Math.max(0, etc - rainMm * 0.7)
  const soilAdjustment = soilMoisture < 45 ? 1.25 : soilMoisture > 75 ? 0.65 : 1.0
  const adjustedMm = Number((netNeedMm * soilAdjustment).toFixed(2))
  const minutes = Math.max(15, Math.min(90, Math.round((adjustedMm / crop.flowRateMmPerHour) * 60)))

  return {
    et0,
    kc,
    etc,
    action: minutes >= 20 ? 'irrigate' : 'light',
    minutes,
    litersPerSqm: Number(adjustedMm.toFixed(1)),
    rainProb,
    headline: `${minutes} daqiqa sug'oring`,
    detail: `Bug'lanish ET₀=${et0} mm, ekin koeffitsienti K꜀=${kc} → ET꜀=${etc} mm/kun (~${adjustedMm.toFixed(1)} L/m²).`,
    shortAction: minutes >= 40 ? "Ertalab 06:30 da chuqur sug'orish" : "Yengil tomchilatib sug'orish",
  }
}

/**
 * Disease & Pest Risk Scoring Engine (0–100)
 */
export function calculateDiseaseRisk({
  temp = 21,
  humidity = 78,
  rainProb = 20,
  daysSinceTreatment = 10,
  windSpeed = 2.2,
}) {
  const dewPoint = calculateDewPoint(temp, humidity)
  const dewSpread = Math.max(0, temp - dewPoint)

  // Temperature factor (18–25°C peak for late/early blight & powdery mildew)
  let tempScore = 10
  if (temp >= 18 && temp <= 25) {
    tempScore = 30
  } else if (temp >= 14 && temp <= 30) {
    tempScore = 20
  }

  // Humidity & dew point proximity
  let humidityScore = 8
  if (humidity >= 80) {
    humidityScore = 32
  } else if (humidity >= 68) {
    humidityScore = 22
  } else if (humidity >= 55) {
    humidityScore = 14
  }

  const dewBonus = dewSpread <= 2.5 ? 10 : dewSpread <= 5 ? 5 : 0
  const rainScore = rainProb >= 60 ? 12 : rainProb >= 35 ? 6 : 0
  const treatmentScore = Math.min(18, Math.round(Math.max(0, daysSinceTreatment - 3) * 1.6))
  const windMitigation = windSpeed >= 6 ? -8 : windSpeed >= 4 ? -4 : 0

  const score = Math.max(5, Math.min(98, Math.round(tempScore + humidityScore + dewBonus + rainScore + treatmentScore + windMitigation)))

  let level = 'Past'
  let tone = 'success'
  let disease = 'Fungal stress past'
  let headline = "Ekin holati barqaror"
  let recommendation = "Hozircha favqulodda ishlov kerak emas. Muntazam kuzatuvni davom ettiring."

  if (score >= 70) {
    level = 'Yuqori'
    tone = 'danger'
    disease = temp >= 18 && temp <= 24 ? 'Fitoftoroz va un-shudring' : "Zamburug'li barg dog'i"
    headline = `${disease} xavfi yuqori (${score}/100)`
    recommendation =
      "Barglarni namlamang. Ertalabki soatlarda misli yoki biofungitsid bilan profilaktik purkash tavsiya etiladi."
  } else if (score >= 45) {
    level = "O'rta"
    tone = 'warning'
    disease = humidity >= 70 ? 'Erta kuyish va namlik stressi' : 'Un-shudring ehtimoli'
    headline = `${disease} (${score}/100)`
    recommendation =
      "Shamollatishni yaxshilang va pastki qari barglarni ko'zdan kechiring. Profilaktik kuzatuvni kuchaytiring."
  }

  return {
    score,
    level,
    tone,
    dewPoint,
    disease,
    headline,
    recommendation,
    factors: [
      { label: 'Harorat ta’siri', value: tempScore, max: 30 },
      { label: 'Namlik va shudring', value: Math.min(42, humidityScore + dewBonus), max: 42 },
      { label: "Yog'ingarchilik", value: rainScore, max: 12 },
      { label: 'Oxirgi ishlovdan beri', value: treatmentScore, max: 18 },
    ],
  }
}

/**
 * Generates Today's prioritized Top 3 actions (Progressive Disclosure)
 */
export function buildTodayTasks({ weatherCurrent, forecast = [], cropKey = 'tomato', stage = 'gullash', daysSinceTreatment = 9, lat = 41.3 }) {
  const todayForecast = forecast[0] || {
    date: new Date().toISOString().slice(0, 10),
    tempMax: (weatherCurrent?.temp ?? 24) + 4,
    tempMin: (weatherCurrent?.temp ?? 24) - 5,
    tempMean: weatherCurrent?.temp ?? 24,
    humidity: weatherCurrent?.humidity ?? 58,
    rainProb: weatherCurrent?.rainProb ?? 15,
    rainMm: 0,
    windSpeed: weatherCurrent?.windSpeed ?? 3,
  }

  const irrigation = calculateIrrigationPlan({ weatherDay: todayForecast, cropKey, stage, lat })
  const risk = calculateDiseaseRisk({
    temp: weatherCurrent?.temp ?? todayForecast.tempMean,
    humidity: weatherCurrent?.humidity ?? todayForecast.humidity,
    rainProb: todayForecast.rainProb,
    daysSinceTreatment,
    windSpeed: weatherCurrent?.windSpeed ?? todayForecast.windSpeed,
  })

  const tasks = [
    {
      id: 'task-irrigation',
      priority: irrigation.action === 'delay' ? 2 : 1,
      category: "Sug'orish",
      title: irrigation.headline,
      subtitle: irrigation.shortAction,
      detail: irrigation.detail,
      badge: irrigation.action === 'delay' ? 'Kechiktirildi' : `${irrigation.minutes} daq`,
      tone: irrigation.action === 'delay' ? 'warning' : 'accent',
    },
    {
      id: 'task-protection',
      priority: risk.score >= 70 ? 0 : 2,
      category: 'Himoya',
      title: risk.score >= 70 ? 'Profilaktik dori seping' : risk.score >= 45 ? 'Barglarni tekshiring' : "Sog'liq nazorati yetarli",
      subtitle: `Xavf indeksi: ${risk.score}/100 (${risk.level})`,
      detail: `${risk.recommendation} Shudring nuqtasi: ${risk.dewPoint}°C.`,
      badge: `${risk.score}/100`,
      tone: risk.tone,
    },
    {
      id: 'task-nutrition',
      priority: 3,
      category: 'Oziqlantirish',
      title: stage === 'gullash' ? "Kaliy va bor qo'shimchasi" : stage === 'pishish' ? "Kalsiy-kaliy muvozanati" : "Azot-fosfor tayanch o'g'iti",
      subtitle: `${getCropByKey(cropKey).name} · ${GROWTH_STAGES.find((s) => s.key === stage)?.label ?? stage}`,
      detail:
        stage === 'gullash'
          ? "10 litr suvga 15 g kaliy monofosfat eritib ildizdan yoki bargdan kechki salqinda bering."
          : "O'sish bosqichiga mos ravishda ildiz nam bo'lgandan keyin me'yorida oziqlantiring.",
      badge: stage === 'gullash' ? 'Muhim' : 'Rejali',
      tone: 'accent',
    },
  ]

  return {
    irrigation,
    risk,
    tasks: tasks.sort((a, b) => a.priority - b.priority),
  }
}

/**
 * Generates dynamic 7-day smart calendar shifting irrigation/spraying when rain or heat hits
 */
export function buildSmartCalendar({ forecast = [], cropKey = 'tomato', stage = 'gullash', lat = 41.3 }) {
  const dayNames = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan']
  const crop = getCropByKey(cropKey)
  let deferredIrrigation = false

  return forecast.slice(0, 7).map((day, index) => {
    const dateObj = new Date(day.date)
    const irrigation = calculateIrrigationPlan({ weatherDay: day, cropKey, stage, lat })
    const risk = calculateDiseaseRisk({
      temp: day.tempMean,
      humidity: day.humidity,
      rainProb: day.rainProb,
      daysSinceTreatment: 6 + index,
      windSpeed: day.windSpeed,
    })

    const events = []

    if (irrigation.action === 'delay') {
      deferredIrrigation = true
      events.push({
        type: 'delay',
        title: "Sug'orish surildi",
        note: `Yomg'ir ehtimoli ${day.rainProb}%`,
        tone: 'warning',
      })
    } else if (deferredIrrigation || index === 0 || index === 2 || index === 4 || index === 6) {
      events.push({
        type: 'irrigation',
        title: deferredIrrigation ? `Sug'orish (ko'chirilgan) · ${irrigation.minutes} daq` : `Sug'orish · ${irrigation.minutes} daq`,
        note: `ET꜀ ${irrigation.etc} mm · ~${irrigation.litersPerSqm} L/m²`,
        tone: 'accent',
      })
      deferredIrrigation = false
    }

    if (risk.score >= 70 && day.rainProb < 55) {
      events.push({
        type: 'spray',
        title: 'Profilaktik fungitsid',
        note: `${risk.disease} (${risk.score}/100)`,
        tone: 'danger',
      })
    }

    if (index === 1 || index === 5) {
      events.push({
        type: 'fertilizer',
        title: `${crop.name} oziqlantirish`,
        note: stage === 'gullash' ? 'Kaliy + mikroelement' : 'Muvozanatli NPK',
        tone: 'success',
      })
    }

    return {
      date: day.date,
      label: index === 0 ? 'Bugun' : index === 1 ? 'Ertaga' : dayNames[dateObj.getDay()],
      shortDate: `${dateObj.getDate()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}`,
      tempMax: Math.round(day.tempMax),
      tempMin: Math.round(day.tempMin),
      humidity: Math.round(day.humidity),
      rainProb: Math.round(day.rainProb),
      irrigation,
      risk,
      events,
    }
  })
}

export function calculateFieldProfitability(field) {
  const crop = getCropByKey(field.cropKey)
  const areaHa = Math.max(0.05, Number(field.areaHa || 1))
  const expectedYieldKg = Math.round(areaHa * crop.yieldPerHaKg * Number(field.healthFactor ?? 0.92))
  const expectedRevenue = Math.round(expectedYieldKg * crop.marketPricePerKg)
  const totalExpenses = (field.expenses || []).reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const netProfit = expectedRevenue - totalExpenses
  const roiPct = totalExpenses > 0 ? Math.round((netProfit / totalExpenses) * 100) : 100

  return {
    expectedYieldKg,
    expectedRevenue,
    totalExpenses,
    netProfit,
    roiPct,
  }
}

export function formatUzs(amount) {
  const num = Number(amount || 0)
  if (Math.abs(num) >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)} mln so'm`
  }
  return `${Math.round(num).toLocaleString('uz-UZ')} so'm`
}
