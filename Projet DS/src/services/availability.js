// ⚠️ SIMULATION
// Il n'existe pas de source publique gratuite donnant la disponibilité en temps réel
// des bornes en Tunisie. Ce module génère donc un état plausible et stable
// (pseudo-aléatoire déterministe, renouvelé chaque minute).
//
// Pour brancher de vraies données, remplacez `applyAvailability` par les statuts
// renvoyés par l'API de votre opérateur / agrégateur (voir README).

const BUCKET_MS = 60_000 // les disponibilités changent chaque minute
const OFFLINE_BUCKET_MS = 30 * 60_000 // une panne dure ~30 min
const OFFLINE_RATE = 0.08

function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// PRNG déterministe (mulberry32)
function seededRandom(seed) {
  let t = seed
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Ajoute à chaque station : connectors[].available, availableCount, totalCount,
 * status ('available' | 'busy' | 'offline') et updatedAt.
 */
export function applyAvailability(stations, now = Date.now()) {
  const bucket = Math.floor(now / BUCKET_MS)
  const offlineBucket = Math.floor(now / OFFLINE_BUCKET_MS)

  return stations.map((station) => {
    const offline =
      seededRandom(hashString(`${station.id}:off:${offlineBucket}`))() < OFFLINE_RATE
    const rand = seededRandom(hashString(`${station.id}:${bucket}`))

    const connectors = station.connectors.map((c) => ({
      ...c,
      available: offline ? 0 : Math.floor(rand() * (c.count + 1)),
    }))

    const totalCount = connectors.reduce((sum, c) => sum + c.count, 0)
    const availableCount = connectors.reduce((sum, c) => sum + c.available, 0)
    const status = offline ? 'offline' : availableCount > 0 ? 'available' : 'busy'

    return { ...station, connectors, totalCount, availableCount, status, updatedAt: now }
  })
}
