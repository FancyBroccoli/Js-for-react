// Caractéristiques techniques des types de prises.
export const CONNECTOR_INFO = {
  'Type 2': { current: 'AC', description: 'Prise standard européenne (courant alternatif)' },
  CCS: { current: 'DC', description: 'CCS Combo 2 (charge rapide en courant continu)' },
  CHAdeMO: { current: 'DC', description: 'CHAdeMO (charge rapide en courant continu)' },
}

export const currentOf = (type) => CONNECTOR_INFO[type]?.current ?? '—'

// Classes de puissance (kW par prise).
export const POWER_CLASSES = [
  { key: 'normal', label: 'Normale', range: 'moins de 50 kW', test: (kw) => kw < 50 },
  { key: 'fast', label: 'Rapide', range: '50 à 99 kW', test: (kw) => kw >= 50 && kw < 100 },
  { key: 'ultra', label: 'Ultra-rapide', range: '100 kW et plus', test: (kw) => kw >= 100 },
]

export const powerClass = (kw) => POWER_CLASSES.find((c) => c.test(kw)) ?? POWER_CLASSES[0]
