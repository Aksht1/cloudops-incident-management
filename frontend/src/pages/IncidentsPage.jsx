import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import IncidentModal from '../components/IncidentModal.jsx'
import useIncidents from '../hooks/useIncidents.js'
import { getIncidents, SEVERITIES, STATUSES } from '../services/incidents.js'

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

function IncidentTableRow({ incident, onEdit, onDelete }) {
  return (
    <tr>
      <td className="table-incident">
        <Link className="table-title" to={`/incidents/${incident._id}`}>{incident.title}</Link>
        <span>{incident.description}</span>
      </td>
      <td><span className={`badge severity-${incident.severity.toLowerCase()}`}><i />{incident.severity}</span></td>
      <td><span className={`status status-${incident.status.toLowerCase().replace(' ', '-')}`}>{incident.status}</span></td>
      <td className="date-cell">{formatDate(incident.updatedAt)}</td>
      <td>
        <div className="table-actions">
          <button type="button" className="button button-quiet" onClick={() => onEdit(incident)}>Edit</button>
          <button type="button" className="button button-danger" onClick={() => onDelete(incident)}>Delete</button>
        </div>
      </td>
    </tr>
  )
}

export default function IncidentsPage() {
  const { refreshKey, notify, removeIncident } = useIncidents()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState({ search: '', severity: '', status: '' })
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalIncident, setModalIncident] = useState(null)
  const [modalOpen, setModalOpen] = useState(() => searchParams.get('new') === '1')

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await getIncidents(filters, { signal: controller.signal })
        setIncidents(data.incidents)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [filters, refreshKey])

  function updateFilter(event) {
    const { name, value } = event.target
    setFilters((current) => ({ ...current, [name]: value }))
  }

  function closeModal() {
    setModalOpen(false)
    setModalIncident(null)
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }

  async function handleDelete(incident) {
    if (!window.confirm(`Delete "${incident.title}"? This action cannot be undone.`)) return
    try {
      await removeIncident(incident)
    } catch (deleteError) {
      setError(deleteError.message)
      notify(deleteError.message, 'error')
    }
  }

  function clearFilters() {
    setFilters({ search: '', severity: '', status: '' })
  }

  const hasFilters = Boolean(filters.search || filters.severity || filters.status)

  return (
    <>
      <section className="page-heading incidents-heading">
        <div>
          <span className="eyebrow">WORKSPACE</span>
          <h2>Incident Management</h2>
          <p>Track, manage, and resolve reported incidents.</p>
        </div>
        <button className="button button-primary" type="button" onClick={() => {
          setModalIncident(null)
          setModalOpen(true)
        }}><span>＋</span>New Incident</button>
      </section>

      <section className="table-card" aria-label="Incident list">
        <div className="table-toolbar">
          <div className="table-caption"><strong>All incidents</strong><span>{loading ? 'Loading...' : `${incidents.length} records`}</span></div>
          <div className="filters">
            <label className="search-field">
              <span aria-hidden="true">⌕</span>
              <input name="search" value={filters.search} onChange={updateFilter} placeholder="Search incidents..." aria-label="Search incidents" />
            </label>
            <select name="severity" value={filters.severity} onChange={updateFilter} aria-label="Filter by severity">
              <option value="">All severities</option>
              {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
            </select>
            <select name="status" value={filters.status} onChange={updateFilter} aria-label="Filter by status">
              <option value="">All statuses</option>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            {hasFilters && <button className="clear-filters" type="button" onClick={clearFilters}>Clear filters</button>}
          </div>
        </div>

        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {loading ? (
          <div className="table-state"><span className="spinner" />Loading incidents...</div>
        ) : incidents.length ? (
          <div className="table-scroll">
            <table className="incident-table">
              <thead><tr><th>Incident</th><th>Severity</th><th>Status</th><th>Last updated</th><th>Actions</th></tr></thead>
              <tbody>{incidents.map((incident) => (
                <IncidentTableRow key={incident._id} incident={incident}
                  onEdit={(item) => { setModalIncident(item); setModalOpen(true) }}
                  onDelete={handleDelete} />
              ))}</tbody>
            </table>
          </div>
        ) : (
          <div className="table-state table-empty">
            <span className="empty-icon">◈</span>
            <strong>{hasFilters ? 'No matching incidents' : 'No incidents yet'}</strong>
            <span>{hasFilters ? 'Try changing your search or filter selection.' : 'Create an incident to begin tracking operational issues.'}</span>
            {hasFilters
              ? <button className="button button-quiet" type="button" onClick={clearFilters}>Clear filters</button>
              : <button className="button button-primary" type="button" onClick={() => setModalOpen(true)}>＋ Create incident</button>}
          </div>
        )}
      </section>

      {modalOpen && <IncidentModal incident={modalIncident} onClose={closeModal} />}
    </>
  )
}
