import { useEffect } from 'react'
import StationCard from './StationCard.jsx'

export default function StationList({
  stations,
  selectedId,
  onSelect,
  onDetails,
  loading,
  error,
}) {
  // Fait défiler la liste jusqu'à la borne sélectionnée (ex. clic sur la carte).
  useEffect(() => {
    if (!selectedId) return
    document
      .getElementById(`station-${selectedId}`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selectedId])

  if (loading) return <p className="empty">Chargement des bornes…</p>
  if (error) return <p className="empty empty--error">{error}</p>
  if (stations.length === 0) {
    return <p className="empty">Aucune borne ne correspond à votre recherche.</p>
  }

  return (
    <ul className="list">
      {stations.map((s) => (
        <StationCard
          key={s.id}
          station={s}
          selected={s.id === selectedId}
          onSelect={onSelect}
          onDetails={onDetails}
        />
      ))}
    </ul>
  )
}
