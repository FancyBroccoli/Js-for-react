import { useEffect, useRef } from 'react'
import StatusBadge from './StatusBadge.jsx'
import { currentOf, powerClass } from '../utils/connectors.js'
import { directionsUrl, formatDistance } from '../utils/geo.js'

const SOURCE_LABELS = {
  osm: 'Position issue d’OpenStreetMap ; prises estimées.',
  demo: 'Station d’exemple : position approximative et données fictives.',
}

/** Fiche technique d'une borne (boîte de dialogue modale). */
export default function StationDetail({ station, updatedLabel, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  const maxKw = Math.max(...station.connectors.map((c) => c.power))
  const totalKw = station.connectors.reduce((sum, c) => sum + c.count * c.power, 0)

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet-body">
        <header className="sheet-head">
          <div>
            <h2 id="sheet-title">{station.name}</h2>
            <p className="sheet-sub">
              {station.city}
              {station.operator && ` · ${station.operator}`}
            </p>
          </div>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </header>

        <StatusBadge status={station.status} />

        <dl className="specs">
          <div>
            <dt>Puissance maximale</dt>
            <dd>{maxKw} kW</dd>
          </div>
          <div>
            <dt>Puissance totale</dt>
            <dd>{totalKw} kW</dd>
          </div>
          <div>
            <dt>Nombre de prises</dt>
            <dd>{station.totalCount}</dd>
          </div>
          <div>
            <dt>Prises libres</dt>
            <dd>{station.availableCount}</dd>
          </div>
          <div>
            <dt>Type de charge</dt>
            <dd>{powerClass(maxKw).label}</dd>
          </div>
          <div>
            <dt>Coordonnées GPS</dt>
            <dd>
              {station.lat.toFixed(5)}, {station.lon.toFixed(5)}
            </dd>
          </div>
          {station.distance != null && (
            <div>
              <dt>Distance</dt>
              <dd>{formatDistance(station.distance)}</dd>
            </div>
          )}
        </dl>

        <h3 className="sheet-title-2">Prises</h3>
        <table className="conn-table">
          <thead>
            <tr>
              <th scope="col">Type</th>
              <th scope="col">Courant</th>
              <th scope="col">Puissance</th>
              <th scope="col">Libres</th>
            </tr>
          </thead>
          <tbody>
            {station.connectors.map((c) => (
              <tr key={`${c.type}-${c.power}`}>
                <th scope="row">{c.type}</th>
                <td>{currentOf(c.type)}</td>
                <td>{c.power} kW</td>
                <td className={c.available > 0 ? 'is-free' : 'is-none'}>
                  {c.available}/{c.count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="sheet-note">
          {SOURCE_LABELS[station.source]} Disponibilité simulée, mise à jour à {updatedLabel}.
        </p>

        <a
          className="btn btn--active btn--block"
          href={directionsUrl(station)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Itinéraire ↗
        </a>
      </div>
    </dialog>
  )
}
