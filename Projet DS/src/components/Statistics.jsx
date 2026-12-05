const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

function Kpi({ label, value, unit }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">
        {value}
        {unit && <small>{unit}</small>}
      </span>
    </div>
  )
}

function BarList({ items, unit }) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <ul className="bars">
      {items.map((item) => (
        <li key={item.label} className="bar-row" title={`${item.label} : ${item.value} ${unit}`}>
          <span className="bar-label">
            {item.label}
            {item.hint && <small>{item.hint}</small>}
          </span>
          <span className="bar-line">
            <span className="bar-fill" style={{ '--ratio': item.value / max }} />
            <span className="bar-value">{item.value}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Card({ title, subtitle, children }) {
  return (
    <section className="stat-card">
      <h2>{title}</h2>
      {subtitle && <p className="stat-sub">{subtitle}</p>}
      {children}
    </section>
  )
}

export default function Statistics({ stats, updatedLabel }) {
  const rate = Math.round(stats.availabilityRate)

  return (
    <div className="stats">
      <div className="kpis">
        <Kpi label="Stations" value={stats.stationCount} />
        <Kpi label="Prises (points de charge)" value={stats.plugCount} />
        <Kpi label="Villes couvertes" value={stats.cityCount} />
        <Kpi label="Puissance installée" value={nf.format(stats.installedKw)} unit=" kW" />
        <Kpi label="Puissance moyenne / prise" value={nf.format(stats.avgPowerPerPlug)} unit=" kW" />
        <Kpi label="Stations en charge rapide (≥ 50 kW)" value={stats.fastStations} />
      </div>

      <div className="stats-grid">
        <Card title="Disponibilité" subtitle="Prises libres sur l'ensemble du réseau">
          <p className="hero">
            <span className="hero-value">
              {rate}
              <small>%</small>
            </span>
            <span className="hero-text">
              {stats.freePlugs} prises libres sur {stats.plugCount}
            </span>
          </p>
          <div
            className="meter"
            role="meter"
            aria-label="Taux de prises libres"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rate}
          >
            <span className="meter-fill" style={{ width: `${stats.availabilityRate}%` }} />
          </div>

          <h3 className="stat-subtitle">Stations par état</h3>
          <div className="segments" role="img" aria-label="Répartition des stations par état">
            {stats.byStatus
              .filter((s) => s.value > 0)
              .map((s) => (
              <span
                key={s.key}
                className={`segment segment--${s.key}`}
                style={{ flexGrow: s.value }}
                title={`${s.label} : ${s.value}`}
              />
            ))}
          </div>
          <ul className="legend">
            {stats.byStatus.map((s) => (
              <li key={s.key}>
                <span className={`swatch swatch--${s.key}`} aria-hidden="true" />
                <span className="legend-label">{s.label}</span>
                <span className="legend-value">
                  {s.value} <small>({Math.round(s.share)} %)</small>
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Types de prises" subtitle="Nombre de prises par connecteur">
          <BarList items={stats.plugsByType} unit="prises" />
        </Card>

        <Card title="Puissance de charge" subtitle="Nombre de prises par classe de puissance">
          <BarList items={stats.plugsByPower} unit="prises" />
          <p className="stat-foot">
            Puissance maximale du réseau : <strong>{stats.maxKw} kW</strong>
          </p>
        </Card>

        <Card title="Stations par ville" subtitle="Les 8 villes les mieux équipées">
          <BarList items={stats.topCities} unit="stations" />
        </Card>
      </div>

      <p className="stats-note">
        Indicateurs calculés sur les {stats.stationCount} stations du réseau — mise à jour à{' '}
        {updatedLabel}. Données de démonstration : disponibilité simulée.
      </p>
    </div>
  )
}
