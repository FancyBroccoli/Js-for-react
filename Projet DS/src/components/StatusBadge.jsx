import { STATUS_LABELS } from '../utils/status.js'

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge--${status}`}>
      <span className="badge-dot" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  )
}
