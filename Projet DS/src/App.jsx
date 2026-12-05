import { useCallback, useEffect, useMemo, useState } from 'react'
import Filters from './components/Filters.jsx'
import StationList from './components/StationList.jsx'
import MapView from './components/MapView.jsx'
import Statistics from './components/Statistics.jsx'
import StationDetail from './components/StationDetail.jsx'
import { fetchStations } from './services/stationsService.js'
import { applyAvailability } from './services/availability.js'
import { computeStats } from './services/statistics.js'
import { distanceKm, normalize } from './utils/geo.js'
import { useMediaQuery } from './hooks/useMediaQuery.js'
import './App.css'

const REFRESH_MS = 30_000

export default function App() {
  const [baseStations, setBaseStations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [now, setNow] = useState(() => Date.now())

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [types, setTypes] = useState([])

  const [selectedId, setSelectedId] = useState(null)
  const [view, setView] = useState('map') // 'map' | 'list' (mobile uniquement) | 'stats'
  const [detailId, setDetailId] = useState(null)
  const [showNotice, setShowNotice] = useState(true)
  const isDesktop = useMediaQuery('(min-width: 860px)')

  const [userPos, setUserPos] = useState(null)
  const [locating, setLocating] = useState(false)
  const [geoError, setGeoError] = useState(null)

  // Chargement des bornes
  useEffect(() => {
    let cancelled = false
    fetchStations()
      .then((data) => !cancelled && setBaseStations(data))
      .catch(() => !cancelled && setError('Impossible de charger les bornes.'))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  // Actualisation périodique des disponibilités
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), REFRESH_MS)
    return () => clearInterval(id)
  }, [])

  // Bornes + disponibilité + distance
  const stations = useMemo(() => {
    return applyAvailability(baseStations, now).map((s) =>
      userPos ? { ...s, distance: distanceKm(userPos, s) } : s,
    )
  }, [baseStations, now, userPos])

  // Statistiques de tout le réseau (indépendantes de la recherche / des filtres)
  const stats = useMemo(() => computeStats(stations), [stations])
  const detailStation = stations.find((s) => s.id === detailId) ?? null

  const connectorTypes = useMemo(
    () => [...new Set(baseStations.flatMap((s) => s.connectors.map((c) => c.type)))].sort(),
    [baseStations],
  )

  // Recherche + type de prise (avant filtre de statut, pour les compteurs)
  const searched = useMemo(() => {
    const q = normalize(query.trim())
    return stations.filter((s) => {
      if (types.length && !s.connectors.some((c) => types.includes(c.type))) return false
      if (!q) return true
      return normalize(`${s.name} ${s.city} ${s.operator ?? ''}`).includes(q)
    })
  }, [stations, query, types])

  const counts = useMemo(
    () => ({
      all: searched.length,
      available: searched.filter((s) => s.status === 'available').length,
      busy: searched.filter((s) => s.status === 'busy').length,
      offline: searched.filter((s) => s.status === 'offline').length,
    }),
    [searched],
  )

  const filtered = useMemo(() => {
    const list = status === 'all' ? searched : searched.filter((s) => s.status === status)
    return [...list].sort((a, b) =>
      userPos
        ? a.distance - b.distance
        : a.city.localeCompare(b.city, 'fr') || a.name.localeCompare(b.name, 'fr'),
    )
  }, [searched, status, userPos])

  const handleSelect = useCallback((id) => {
    setSelectedId(id)
    setView('map') // sur mobile : bascule sur la carte
  }, [])

  const toggleType = (type) =>
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))

  const locate = () => {
    if (!navigator.geolocation) {
      setGeoError("La géolocalisation n'est pas disponible sur cet appareil.")
      return
    }
    setLocating(true)
    setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        setGeoError("Impossible d'obtenir votre position. Vérifiez l'autorisation du navigateur.")
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }

  const updatedLabel = new Date(now).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#fff" fillOpacity=".18" />
            <path d="M18 4 8 18h7l-1 10 10-14h-7z" fill="#fff" />
          </svg>
          <div>
            <h1>Bornes de recharge</h1>
            <p>Tunisie</p>
          </div>
        </div>
        <nav className="header-nav" aria-label="Sections">
          <button
            type="button"
            className={view !== 'stats' ? 'is-on' : ''}
            aria-pressed={view !== 'stats'}
            onClick={() => setView('map')}
          >
            Carte
          </button>
          <button
            type="button"
            className={view === 'stats' ? 'is-on' : ''}
            aria-pressed={view === 'stats'}
            onClick={() => setView('stats')}
          >
            Statistiques
          </button>
        </nav>
        <div className="header-right">
          <span className="updated">Mis à jour {updatedLabel}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNow(Date.now())}
            aria-label="Actualiser les disponibilités"
            title="Actualiser"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35Z"
              />
            </svg>
          </button>
        </div>
      </header>

      {showNotice && (
        <div className="notice" role="note">
          <span>
            <strong>Démo :</strong> disponibilité simulée, emplacements indicatifs.
          </span>
          <button
            type="button"
            className="notice-close"
            onClick={() => setShowNotice(false)}
            aria-label="Fermer le message"
          >
            ×
          </button>
        </div>
      )}

      {view !== 'stats' && (
        <Filters
          query={query}
          onQueryChange={setQuery}
          status={status}
          onStatusChange={setStatus}
          counts={counts}
          connectorTypes={connectorTypes}
          selectedTypes={types}
          onToggleType={toggleType}
          onLocate={locate}
          locating={locating}
          located={Boolean(userPos)}
        />
      )}
      {view !== 'stats' && geoError && (
        <p className="geo-error" role="alert">
          {geoError}
        </p>
      )}

      {/* La carte reste montée (masquée) pendant l'affichage des statistiques
          pour conserver son zoom et sa position. */}
      <main className="main" data-view={view}>
        <aside className="sidebar" aria-label="Liste des bornes">
          <StationList
            stations={filtered}
            selectedId={selectedId}
            onSelect={handleSelect}
            onDetails={setDetailId}
            loading={loading}
            error={error}
          />
        </aside>
        <section className="map-pane" aria-label="Carte des bornes">
          <MapView
            stations={filtered}
            selectedId={selectedId}
            onSelect={handleSelect}
            onDetails={setDetailId}
            userPos={userPos}
            visible={view !== 'stats' && (view === 'map' || isDesktop)}
          />
        </section>
      </main>

      {view === 'stats' && (
        <div className="stats-pane">
          <Statistics stats={stats} updatedLabel={updatedLabel} />
        </div>
      )}

      <nav className="tabs" aria-label="Affichage">
        <button
          type="button"
          className={view === 'map' ? 'is-on' : ''}
          aria-pressed={view === 'map'}
          onClick={() => setView('map')}
        >
          Carte
        </button>
        <button
          type="button"
          className={view === 'list' ? 'is-on' : ''}
          aria-pressed={view === 'list'}
          onClick={() => setView('list')}
        >
          Liste <span className="chip-count">{filtered.length}</span>
        </button>
        <button
          type="button"
          className={view === 'stats' ? 'is-on' : ''}
          aria-pressed={view === 'stats'}
          onClick={() => setView('stats')}
        >
          Stats
        </button>
      </nav>

      {detailStation && (
        <StationDetail
          station={detailStation}
          updatedLabel={updatedLabel}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  )
}
