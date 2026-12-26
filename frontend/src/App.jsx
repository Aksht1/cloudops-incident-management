import { useEffect, useState } from 'react'
import './App.css'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/incidents`
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical']
const STATUSES = ['Open', 'In Progress', 'Resolved']
const EMPTY_FORM = {
  title: '',
  description: '',
  severity: 'Medium',
  status: 'Open',
}

async function request(url, options) {
  const response = await fetch(url, options)
  const data = response.status === 204 ? null : await response.json()
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`)
  }
  return data
}

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date))
}

function StatCard({ label, value, tone, icon }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-icon" aria-hidden="true">{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  )
}

function IncidentForm({ incident, onSave, onCancel, saving, error }) {
  const [form, setForm] = useState(incident || EMPTY_FORM)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    setForm(incident || EMPTY_FORM)
    setValidationError('')
  }, [incident])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.title.trim() || !form.description.trim()) {
      setValidationError('Add a title and description before saving.')
      return
    }
    setValidationError('')
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      severity: form.severity,
      status: form.status,
    })
  }

  return (
    <form className="incident-form" onSubmit={submit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{incident ? 'UPDATE RECORD' : 'NEW RECORD'}</span>
          <h2>{incident ? 'Edit incident' : 'Create an incident'}</h2>
        </div>
        {incident && (
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Close form">
            ×
          </button>
        )}
      </div>

      <label>
        Incident title
        <input
          name="title"
          value={form.title}
          onChange={updateField}
          maxLength={120}
          placeholder="e.g. API latency in us-east-1"
          required
        />
      </label>

      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={updateField}
          maxLength={2000}
          placeholder="Describe the impact and what you've observed..."
          rows={4}
          required
        />
      </label>

      <div className="form-row">
        <label>
          Severity
          <select name="severity" value={form.severity} onChange={updateField}>
            {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={updateField}>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>

      {(validationError || error) && (
        <p className="form-error" role="alert">{validationError || error}</p>
      )}
      <div className="form-actions">
        {incident && <button className="button button-quiet" type="button" onClick={onCancel}>Cancel</button>}
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : incident ? 'Save changes' : 'Create incident'}
        </button>
      </div>
    </form>
  )
}

function IncidentRow({ incident, onEdit, onDelete }) {
  return (
    <article className="incident-row">
      <div className="incident-main">
        <div className="incident-title-line">
          <h3>{incident.title}</h3>
          <span className={`badge severity-${incident.severity.toLowerCase()}`}>
            <span className="badge-dot" />{incident.severity}
          </span>
        </div>
        <p className="incident-description">{incident.description}</p>
        <div className="incident-meta">
          <span className={`status status-${incident.status.toLowerCase().replace(' ', '-')}`}>
            {incident.status}
          </span>
          <span>Updated {formatDate(incident.updatedAt)}</span>
        </div>
      </div>
      <div className="row-actions">
        <button type="button" className="button button-quiet" onClick={() => onEdit(incident)}>Edit</button>
        <button type="button" className="button button-danger" onClick={() => onDelete(incident)}>Delete</button>
      </div>
    </article>
  )
}

function App() {
  const [incidents, setIncidents] = useState([])
  const [stats, setStats] = useState({ total: 0, byStatus: {} })
  const [filters, setFilters] = useState({ search: '', severity: '', status: '' })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function loadIncidents() {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams()
        for (const [key, value] of Object.entries(filters)) {
          if (value) params.set(key, value)
        }
        const query = params.toString()
        const data = await request(`${API_URL}${query ? `?${query}` : ''}`, {
          signal: controller.signal,
        })
        setIncidents(data.incidents)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    loadIncidents()
    return () => controller.abort()
  }, [filters, refreshKey])

  useEffect(() => {
    const controller = new AbortController()
    request(`${API_URL}/stats`, { signal: controller.signal })
      .then(setStats)
      .catch((statsError) => {
        if (statsError.name !== 'AbortError') setError(statsError.message)
      })
    return () => controller.abort()
  }, [refreshKey])

  function updateFilter(event) {
    const { name, value } = event.target
    setFilters((current) => ({ ...current, [name]: value }))
  }

  async function saveIncident(values) {
    setSaving(true)
    setFormError('')
    try {
      await request(editing ? `${API_URL}/${editing._id}` : API_URL, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      setEditing(null)
      setRefreshKey((key) => key + 1)
    } catch (saveError) {
      setFormError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteIncident(incident) {
    if (!window.confirm(`Delete "${incident.title}"? This cannot be undone.`)) return
    setError('')
    try {
      await request(`${API_URL}/${incident._id}`, { method: 'DELETE' })
      if (editing?._id === incident._id) setEditing(null)
      setRefreshKey((key) => key + 1)
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  function clearFilters() {
    setFilters({ search: '', severity: '', status: '' })
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="CloudOps home">
          <span className="brand-mark">C</span>
          <span>cloud<span>ops</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <div className="nav-item nav-active"><span className="nav-glyph">▦</span> Incident overview</div>
        <div className="sidebar-footer">
          <span className="online-indicator" />
          <span>Operations workspace</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Incidents</div>
          <div className="user-chip"><span className="user-avatar">OP</span><span>Operations</span></div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <span className="eyebrow">CLOUD OPERATIONS</span>
              <h1>Incident overview</h1>
              <p className="page-subtitle">Monitor, triage, and resolve incidents across your infrastructure.</p>
            </div>
            <a className="button button-primary" href="#create-incident">＋ New incident</a>
          </section>

          <section className="stats-grid" aria-label="Incident statistics">
            <StatCard label="Total incidents" value={stats.total ?? 0} tone="blue" icon="◈" />
            <StatCard label="Open" value={stats.byStatus?.Open ?? 0} tone="amber" icon="◷" />
            <StatCard label="In progress" value={stats.byStatus?.['In Progress'] ?? 0} tone="purple" icon="◉" />
            <StatCard label="Resolved" value={stats.byStatus?.Resolved ?? 0} tone="green" icon="✓" />
          </section>

          <section className="content-grid">
            <div className="incident-panel">
              <div className="panel-heading">
                <div>
                  <h2>All incidents</h2>
                  <p>Review and manage reported incidents.</p>
                </div>
                <span className="result-count">{incidents.length} shown</span>
              </div>

              <div className="filters">
                <label className="search-field">
                  <span aria-hidden="true">⌕</span>
                  <input
                    name="search"
                    value={filters.search}
                    onChange={updateFilter}
                    placeholder="Search incidents..."
                    aria-label="Search incidents"
                  />
                </label>
                <select name="severity" value={filters.severity} onChange={updateFilter} aria-label="Filter by severity">
                  <option value="">All severities</option>
                  {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
                </select>
                <select name="status" value={filters.status} onChange={updateFilter} aria-label="Filter by status">
                  <option value="">All statuses</option>
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
                {(filters.search || filters.severity || filters.status) && (
                  <button className="clear-filters" type="button" onClick={clearFilters}>Clear</button>
                )}
              </div>

              {error && <div className="notice notice-error" role="alert">{error}</div>}
              {loading ? (
                <div className="empty-state"><span className="spinner" />Loading incidents...</div>
              ) : incidents.length ? (
                <div className="incident-list">
                  {incidents.map((incident) => (
                    <IncidentRow
                      key={incident._id}
                      incident={incident}
                      onEdit={(item) => { setEditing(item); setFormError('') }}
                      onDelete={deleteIncident}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">◈</span>
                  <h3>{filters.search || filters.severity || filters.status ? 'No matching incidents' : 'No incidents yet'}</h3>
                  <p>{filters.search || filters.severity || filters.status
                    ? 'Try changing your search or filters.'
                    : 'Create an incident to start tracking operational issues.'}</p>
                  {(filters.search || filters.severity || filters.status) && (
                    <button className="button button-quiet" type="button" onClick={clearFilters}>Clear filters</button>
                  )}
                </div>
              )}
            </div>

            <div id="create-incident">
              <IncidentForm
                key={editing?._id || 'new-incident'}
                incident={editing}
                onSave={saveIncident}
                onCancel={() => { setEditing(null); setFormError('') }}
                saving={saving}
                error={formError}
              />
              <div className="guidance-card">
                <span className="guidance-icon">i</span>
                <div>
                  <strong>Incident response</strong>
                  <p>Keep incident details current so your team can coordinate an effective response.</p>
                </div>
              </div>
            </div>
          </section>
          <footer className="page-footer">CloudOps Incident Management <span>•</span> Keep services reliable</footer>
        </div>
      </main>
    </div>
  )
}

export default App
