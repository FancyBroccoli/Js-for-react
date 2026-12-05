import StatusBadge from './StatusBadge.jsx'
import ConnectorList from './ConnectorList.jsx'
import { directionsUrl, formatDistance } from '../utils/geo.js'

export default function StationCard({ station, selected, onSelect, onDetails }) {
  return (
    <li id={`station-${station.id}`} className={`card ${selected ? 'card--selected' : ''}`}>
      <button
        type="button"
        className="card-main"
        aria-pressed={selected}
        onClick={() => onSelect(station.id)}
      >
        <span className="card-top">
          <span className="card-title">{station.name}</span>
          <StatusBadge status={station.status} />
        </span>
        <span className="card-sub">
          {station.city}
          {station.operator && ` · ${station.operator}`}
          {station.distance != null && ` · ${formatDistance(station.distance)}`}
          {station.source === 'demo' && <span className="tag">démo</span>}
        </span>
        <ConnectorList connectors={station.connectors} />
      </button>
      <div className="card-foot">
        <span className="card-free">
          {station.status === 'offline'
            ? 'Hors service'
            : `${station.availableCount}/${station.totalCount} prises libres`}
        </span>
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
    </li>
  )
}
