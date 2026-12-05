import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import StatusBadge from './StatusBadge.jsx'
import ConnectorList from './ConnectorList.jsx'
import { directionsUrl } from '../utils/geo.js'

const TUNISIA_CENTER = [34.2, 9.6]

// --- Icônes de marqueurs (une par couple statut / sélection) ---------------
const iconCache = new Map()
function pinIcon(status, selected) {
  const key = `${status}-${selected}`
  if (!iconCache.has(key)) {
    iconCache.set(
      key,
      L.divIcon({
        className: 'pin-wrap',
        html: `<span class="pin pin--${status}${selected ? ' pin--selected' : ''}"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg></span>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      }),
    )
  }
  return iconCache.get(key)
}

// --- Contrôleurs de carte --------------------------------------------------

/** Recalcule la taille de la carte quand elle redevient visible (onglet mobile). */
function InvalidateOnVisible({ visible }) {
  const map = useMap()
  useEffect(() => {
    if (visible) map.invalidateSize()
  }, [visible, map])
  return null
}

/** Cadre la carte sur les bornes affichées quand l'ensemble filtré change. */
function FitToStations({ stations, visible }) {
  const map = useMap()
  const key = stations.map((s) => s.id).join(',')
  const pending = useRef(true)

  useEffect(() => {
    pending.current = true
  }, [key])

  useEffect(() => {
    if (!visible || !pending.current || stations.length === 0) return
    pending.current = false
    map.invalidateSize() // sécurité : taille du conteneur à jour avant de cadrer
    if (stations.length === 1) {
      map.setView([stations[0].lat, stations[0].lon], 13)
    } else {
      map.fitBounds(L.latLngBounds(stations.map((s) => [s.lat, s.lon])), {
        padding: [40, 40],
        maxZoom: 13,
      })
    }
    // `stations` est couvert par `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, visible, map])

  return null
}

function FlyToUser({ userPos }) {
  const map = useMap()
  useEffect(() => {
    if (userPos) map.flyTo([userPos.lat, userPos.lon], 12, { duration: 0.8 })
  }, [userPos, map])
  return null
}

// --- Marqueur d'une borne --------------------------------------------------
function StationMarker({ station, selected, onSelect, onDetails }) {
  const map = useMap()
  const markerRef = useRef(null)

  useEffect(() => {
    if (!selected) return
    map.flyTo([station.lat, station.lon], Math.max(map.getZoom(), 13), { duration: 0.6 })
    markerRef.current?.openPopup()
    // on ne réagit qu'au changement de sélection
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  return (
    <Marker
      ref={markerRef}
      position={[station.lat, station.lon]}
      icon={pinIcon(station.status, selected)}
      eventHandlers={{ click: () => onSelect(station.id) }}
    >
      <Popup autoPan={false}>
        <div className="popup">
          <strong className="popup-title">{station.name}</strong>
          <div className="popup-sub">
            {station.city}
            {station.operator && ` · ${station.operator}`}
          </div>
          <StatusBadge status={station.status} />
          <ConnectorList connectors={station.connectors} />
          <span className="card-actions">
            <button type="button" className="link link--btn" onClick={() => onDetails(station.id)}>
              Fiche technique
            </button>
            <a
              className="link"
              href={directionsUrl(station)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Itinéraire ↗
            </a>
          </span>
        </div>
      </Popup>
    </Marker>
  )
}

// --- Carte -----------------------------------------------------------------
export default function MapView({ stations, selectedId, onSelect, onDetails, userPos, visible }) {
  return (
    <MapContainer center={TUNISIA_CENTER} zoom={6} minZoom={5} className="map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <InvalidateOnVisible visible={visible} />
      <FitToStations stations={stations} visible={visible} />
      <FlyToUser userPos={userPos} />

      {userPos && (
        <CircleMarker
          center={[userPos.lat, userPos.lon]}
          radius={9}
          pathOptions={{ color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }}
        />
      )}

      {stations.map((s) => (
        <StationMarker
          key={s.id}
          station={s}
          selected={s.id === selectedId}
          onSelect={onSelect}
          onDetails={onDetails}
        />
      ))}
    </MapContainer>
  )
}
