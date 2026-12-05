export default function ConnectorList({ connectors }) {
  return (
    <ul className="connectors">
      {connectors.map((conn) => (
        <li key={`${conn.type}-${conn.power}`} className="connector">
          <span className="connector-type">{conn.type}</span>
          <span className="connector-power">{conn.power} kW</span>
          <span
            className={`connector-free ${conn.available > 0 ? 'is-free' : 'is-none'}`}
            title="Prises libres / total"
          >
            {conn.available}/{conn.count}
          </span>
        </li>
      ))}
    </ul>
  )
}
