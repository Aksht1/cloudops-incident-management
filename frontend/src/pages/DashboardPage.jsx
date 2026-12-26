import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getIncidentStats, getIncidents, SEVERITIES, STATUSES } from '../services/incidents.js'
import useIncidents from '../hooks/useIncidents.js'

const TODAY = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}).format(new Date())

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date))
}

function StatCard({ label, value, icon, tone }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <span className="stat-icon" aria-hidden="true">{icon}</span>
      <span className="stat-copy"><span>{label}</span><strong>{value}</strong></span>
    </article>
  )
}

function DistributionChart({ title, description, items, colors, loading }) {
  const max = Math.max(1, ...items.map(([, count]) => count))
  return (
    <section className="chart-card">
      <div className="section-heading">
        <div><h2>{title}</h2><p>{description}</p></div>
      </div>
      {loading ? <div className="chart-loading">Loading analytics...</div> : (
        <div className="chart-list">
          {items.map(([label, value], index) => (
            <div className="chart-row" key={label}>
              <div className="chart-label"><i style={{ '--chart-color': colors[index] }} />{label}<strong>{value}</strong></div>
              <div className="chart-track" role="img" aria-label={`${label}: ${value}`}>
                <span style={{ width: `${value ? Math.max(5, (value / max) * 100) : 0}%`, backgroundColor: colors[index] }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function RecentIncident({ incident }) {
  return (
    <article className="recent-row">
      <span className="recent-symbol" aria-hidden="true">!</span>
      <span className="recent-main">
        <Link className="recent-title" to={`/incidents/${incident._id}`}>{incident.title}</Link>
        <span className="recent-updated">Updated {formatDate(incident.updatedAt)}</span>
      </span>
      <span className={`badge severity-${incident.severity.toLowerCase()}`}>{incident.severity}</span>
      <span className={`status status-${incident.status.toLowerCase().replace(' ', '-')}`}>{incident.status}</span>
    </article>
  )
}

export default function DashboardPage() {
  const { refreshKey } = useIncidents()
  const [incidents, setIncidents] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function loadDashboard() {
      setLoading(true)
      setError('')
      const results = await Promise.allSettled([
        getIncidentStats({ signal: controller.signal }),
        getIncidents({}, { signal: controller.signal }),
      ])
      if (controller.signal.aborted) return
      const [statsResult, incidentsResult] = results
      if (statsResult.status === 'fulfilled') setStats(statsResult.value)
      else setError(statsResult.reason.message)
      if (incidentsResult.status === 'fulfilled') setIncidents(incidentsResult.value.incidents.slice(0, 5))
      else setError((current) => current || incidentsResult.reason.message)
      setLoading(false)
    }
    loadDashboard()
    return () => controller.abort()
  }, [refreshKey])

  return (
    <>
      <section className="page-heading dashboard-heading">
        <div>
          <span className="eyebrow">CLOUD OPERATIONS</span>
          <h2>Dashboard</h2>
          <p>Monitor and manage your cloud infrastructure incidents.</p>
        </div>
        <div className="heading-actions">
          <span className="today-label">{TODAY}</span>
          <Link to="/incidents?new=1" className="button button-primary"><span>＋</span>Create Incident</Link>
        </div>
      </section>

      {error && <div className="notice notice-error" role="alert">{error}</div>}

      <section className="stats-grid" aria-label="Incident statistics">
        <StatCard label="Total incidents" value={stats?.total ?? (loading ? '—' : 0)} tone="blue" icon="◈" />
        <StatCard label="Open incidents" value={stats?.byStatus?.Open ?? (loading ? '—' : 0)} tone="red" icon="◷" />
        <StatCard label="In progress" value={stats?.byStatus?.['In Progress'] ?? (loading ? '—' : 0)} tone="purple" icon="↗" />
        <StatCard label="Resolved" value={stats?.byStatus?.Resolved ?? (loading ? '—' : 0)} tone="green" icon="✓" />
      </section>

      <section className="analytics-grid" aria-label="Incident analytics">
        <DistributionChart
          title="Incidents by severity"
          description="Current distribution across severity levels"
          items={SEVERITIES.map((severity) => [severity, stats?.bySeverity?.[severity] ?? 0])}
          colors={['#4381e8', '#e6ad39', '#e67c36', '#d94d56']}
          loading={loading && !stats}
        />
        <DistributionChart
          title="Incidents by status"
          description="Progress across the response lifecycle"
          items={STATUSES.map((status) => [status, stats?.byStatus?.[status] ?? 0])}
          colors={['#d95c63', '#7184d8', '#3eae82']}
          loading={loading && !stats}
        />
      </section>

      <section className="recent-card">
        <div className="section-heading recent-heading">
          <div><h2>Recent incidents</h2><p>The latest activity across your workspace.</p></div>
          <Link to="/incidents" className="text-link">View all incidents <span>→</span></Link>
        </div>
        {loading && !incidents.length ? (
          <div className="list-state"><span className="spinner" />Loading recent incidents...</div>
        ) : incidents.length ? (
          <div className="recent-list">{incidents.map((incident) => <RecentIncident key={incident._id} incident={incident} />)}</div>
        ) : (
          <div className="list-state empty-recent">
            <span className="empty-icon">◈</span>
            <strong>No incidents to show</strong>
            <span>Create an incident to see recent activity here.</span>
          </div>
        )}
      </section>
    </>
  )
}
