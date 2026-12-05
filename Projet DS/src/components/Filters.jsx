import { STATUS_LABELS } from '../utils/status.js'

const STATUS_OPTIONS = ['all', 'available', 'busy', 'offline']

export default function Filters({
  query,
  onQueryChange,
  status,
  onStatusChange,
  counts,
  connectorTypes,
  selectedTypes,
  onToggleType,
  onLocate,
  locating,
  located,
}) {
  return (
    <section className="toolbar" aria-label="Recherche et filtres">
      <div className="toolbar-row">
        <label className="search">
          <span className="sr-only">Rechercher une borne ou une ville</span>
          <input
            type="search"
            placeholder="Rechercher une ville, une borne…"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </label>
        <button
          type="button"
          className={`btn ${located ? 'btn--active' : ''}`}
          onClick={onLocate}
          disabled={locating}
          aria-label="Autour de moi"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm9 3h-2.07A7 7 0 0 0 13 5.07V3h-2v2.07A7 7 0 0 0 5.07 11H3v2h2.07A7 7 0 0 0 11 18.93V21h2v-2.07A7 7 0 0 0 18.93 13H21v-2Zm-9 6a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z"
            />
          </svg>
          <span>{locating ? 'Localisation…' : 'Autour de moi'}</span>
        </button>
      </div>

      <div className="chips" role="group" aria-label="Filtrer par disponibilité">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`chip chip--${opt} ${status === opt ? 'is-on' : ''}`}
            aria-pressed={status === opt}
            onClick={() => onStatusChange(opt)}
          >
            {opt === 'all' ? 'Toutes' : STATUS_LABELS[opt]}
            <span className="chip-count">{counts[opt]}</span>
          </button>
        ))}
        <span className="chips-sep" aria-hidden="true" />
        {connectorTypes.map((type) => (
          <button
            key={type}
            type="button"
            className={`chip ${selectedTypes.includes(type) ? 'is-on' : ''}`}
            aria-pressed={selectedTypes.includes(type)}
            onClick={() => onToggleType(type)}
          >
            {type}
          </button>
        ))}
      </div>
    </section>
  )
}
