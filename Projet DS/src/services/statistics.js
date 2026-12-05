import { POWER_CLASSES, powerClass } from '../utils/connectors.js'
import { STATUS_LABELS } from '../utils/status.js'

const byValueDesc = (a, b) => b.value - a.value || a.label.localeCompare(b.label, 'fr')
const toItems = (counts) =>
  Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort(byValueDesc)

const pct = (part, whole) => (whole === 0 ? 0 : (part / whole) * 100)

/**
 * Indicateurs du réseau, calculés avec reduce() à partir des stations
 * (déjà enrichies de leur disponibilité par applyAvailability).
 */
export function computeStats(stations) {
  // Stations par statut
  const stationsByStatus = stations.reduce(
    (acc, s) => {
      acc[s.status] += 1
      return acc
    },
    { available: 0, busy: 0, offline: 0 },
  )

  // Totaux : prises, prises libres, puissance installée, puissance max, stations « rapides »
  const totals = stations.reduce(
    (acc, s) => {
      for (const c of s.connectors) {
        acc.plugs += c.count
        acc.freePlugs += c.available
        acc.installedKw += c.count * c.power
        acc.maxKw = Math.max(acc.maxKw, c.power)
      }
      if (s.connectors.some((c) => c.power >= 50)) acc.fastStations += 1
      return acc
    },
    { plugs: 0, freePlugs: 0, installedKw: 0, maxKw: 0, fastStations: 0 },
  )

  // Prises par type de connecteur
  const plugsByType = stations.reduce((acc, s) => {
    for (const c of s.connectors) acc[c.type] = (acc[c.type] ?? 0) + c.count
    return acc
  }, {})

  // Stations par ville
  const stationsByCity = stations.reduce((acc, s) => {
    acc[s.city] = (acc[s.city] ?? 0) + 1
    return acc
  }, {})

  // Prises par classe de puissance
  const plugsByPower = stations.reduce(
    (acc, s) => {
      for (const c of s.connectors) acc[powerClass(c.power).key] += c.count
      return acc
    },
    { normal: 0, fast: 0, ultra: 0 },
  )

  const stationCount = stations.length

  return {
    stationCount,
    plugCount: totals.plugs,
    freePlugs: totals.freePlugs,
    availabilityRate: pct(totals.freePlugs, totals.plugs),
    cityCount: Object.keys(stationsByCity).length,
    installedKw: totals.installedKw,
    maxKw: totals.maxKw,
    avgPowerPerPlug: totals.plugs === 0 ? 0 : totals.installedKw / totals.plugs,
    avgPlugsPerStation: stationCount === 0 ? 0 : totals.plugs / stationCount,
    fastStations: totals.fastStations,
    byStatus: Object.entries(stationsByStatus).map(([key, value]) => ({
      key,
      label: STATUS_LABELS[key],
      value,
      share: pct(value, stationCount),
    })),
    plugsByType: toItems(plugsByType),
    topCities: toItems(stationsByCity).slice(0, 8),
    plugsByPower: POWER_CLASSES.map((c) => ({
      label: c.label,
      hint: c.range,
      value: plugsByPower[c.key],
    })),
  }
}
