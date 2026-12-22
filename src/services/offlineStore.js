// Lightweight IndexedDB Offline-First Store + Background Sync Queue

const DB_NAME = 'agro_yordam_offline_v1'
const DB_VERSION = 1
const STORES = ['kv', 'fields', 'syncQueue']

function hasIndexedDb() {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined'
}

function openDb() {
  if (!hasIndexedDb()) {
    return Promise.resolve(null)
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      for (const store of STORES) {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: store === 'kv' ? 'key' : 'id' })
        }
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function runTx(storeName, mode, operation) {
  return openDb().then((db) => {
    if (!db) {
      return null
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode)
      const store = tx.objectStore(storeName)
      const req = operation(store)

      tx.oncomplete = () => resolve(req?.result ?? null)
      tx.onerror = () => reject(tx.error)
    })
  })
}

export async function cacheSet(key, value) {
  try {
    await runTx('kv', 'readwrite', (store) =>
      store.put({ key, value, updatedAt: Date.now() }),
    )
  } catch {
    try {
      window.localStorage.setItem(`agro_cache_${key}`, JSON.stringify({ value, updatedAt: Date.now() }))
    } catch {
      // Ignore storage quota errors
    }
  }
}

export async function cacheGet(key) {
  try {
    const record = await runTx('kv', 'readonly', (store) => store.get(key))
    if (record) {
      return record.value
    }
  } catch {
    // Fallback below
  }

  try {
    const raw = window.localStorage.getItem(`agro_cache_${key}`)
    return raw ? JSON.parse(raw).value : null
  } catch {
    return null
  }
}

const DEFAULT_FIELDS = [
  {
    id: 'field-1',
    name: 'Shimoliy uchastka',
    cropKey: 'tomato',
    stage: 'gullash',
    areaHa: 1.5,
    healthFactor: 0.92,
    soilMoisture: 61,
    lastTreatmentDays: 9,
    expenses: [
      { id: 'exp-1', title: "Urug' va ko'chat", amount: 6500000, date: '2026-04-02' },
      { id: 'exp-2', title: "Mineral o'g'it (NPK)", amount: 4200000, date: '2026-05-10' },
      { id: 'exp-3', title: 'Profilaktik fungitsid', amount: 1850000, date: '2026-06-01' },
    ],
  },
  {
    id: 'field-2',
    name: 'Janubiy issiqxona',
    cropKey: 'cucumber',
    stage: 'pishish',
    areaHa: 0.4,
    healthFactor: 0.95,
    soilMoisture: 68,
    lastTreatmentDays: 5,
    expenses: [
      { id: 'exp-4', title: "Tomchilatib sug'orish tizimi", amount: 3400000, date: '2026-03-18' },
      { id: 'exp-5', title: "Bioo'g'itlar", amount: 1200000, date: '2026-05-22' },
    ],
  },
]

export async function getFields() {
  try {
    const items = await runTx('fields', 'readonly', (store) => store.getAll())
    if (Array.isArray(items) && items.length) {
      return items
    }
  } catch {
    // Fallback below
  }

  const cached = await cacheGet('fields_fallback')
  if (Array.isArray(cached) && cached.length) {
    return cached
  }

  await saveFields(DEFAULT_FIELDS)
  return DEFAULT_FIELDS
}

export async function saveField(field) {
  try {
    await runTx('fields', 'readwrite', (store) => store.put(field))
  } catch {
    // Fallback handled by list save
  }
  const all = await getFields()
  const exists = all.some((item) => item.id === field.id)
  const next = exists ? all.map((item) => (item.id === field.id ? field : item)) : [field, ...all]
  await cacheSet('fields_fallback', next)
  return next
}

export async function saveFields(fields) {
  try {
    const db = await openDb()
    if (db) {
      await new Promise((resolve, reject) => {
        const tx = db.transaction('fields', 'readwrite')
        const store = tx.objectStore('fields')
        store.clear()
        for (const field of fields) {
          store.put(field)
        }
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
      })
    }
  } catch {
    // Fallback below
  }
  await cacheSet('fields_fallback', fields)
}

export async function removeField(fieldId) {
  try {
    await runTx('fields', 'readwrite', (store) => store.delete(fieldId))
  } catch {
    // Fallback below
  }
  const all = await getFields()
  const next = all.filter((item) => item.id !== fieldId)
  await cacheSet('fields_fallback', next)
  return next
}

export async function enqueueSyncAction(action) {
  const item = {
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...action,
  }

  try {
    await runTx('syncQueue', 'readwrite', (store) => store.put(item))
  } catch {
    const current = (await cacheGet('sync_queue_fallback')) || []
    await cacheSet('sync_queue_fallback', [...current, item])
  }

  return item
}

export async function getSyncQueue() {
  try {
    const items = await runTx('syncQueue', 'readonly', (store) => store.getAll())
    if (Array.isArray(items)) {
      return items
    }
  } catch {
    // Fallback below
  }
  return (await cacheGet('sync_queue_fallback')) || []
}

export async function clearSyncQueue() {
  try {
    await runTx('syncQueue', 'readwrite', (store) => store.clear())
  } catch {
    // Ignore
  }
  await cacheSet('sync_queue_fallback', [])
}
