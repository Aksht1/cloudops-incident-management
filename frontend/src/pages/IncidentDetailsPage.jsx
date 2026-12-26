import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import IncidentModal from '../components/IncidentModal.jsx'
import useIncidents from '../hooks/useIncidents.js'
import { getIncident } from '../services/incidents.js'

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(date))
}

export default function IncidentDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { refreshKey, removeIncident, notify } = useIncidents()
  const [incident, setIncident] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await getIncident(id, { signal: controller.signal })
        setIncident(data.incident)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [id, refreshKey])

  async function handleDelete() {
    if (!window.confirm(`Delete "${incident.title}"? This action cannot be undone.`)) return
    try {
      await removeIncident(incident)
      navigate('/incidents')
    } catch (deleteError) {
      setError(deleteError.message)
      notify(deleteError.message, 'error')
    }
  }

  if (loading) return <div className="table-state detail-state"><span className="spinner" />Loading incident...</div>
  if (error && !incident) {
    return (
      <section className="detail-error">
        <div className="notice notice-error" role="alert">{error}</div>
        <Link className="button button-quiet" to="/incidents">Back to incidents</Link>
      </section>
    )
  }
  if (!incident) return null

  return (
    <>
      <div className="detail-back"><Link to="/incidents">← All incidents</Link></div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <section className="detail-card">
        <header className="detail-header">
          <div>
            <span className="eyebrow">INCIDENT DETAILS</span>
            <h2>{incident.title}</h2>
            <div className="detail-badges">
              <span className={`badge severity-${incident.severity.toLowerCase()}`}><i />{incident.severity}</span>
              <span className={`status status-${incident.status.toLowerCase().replace(' ', '-')}`}>{incident.status}</span>
            </div>
          </div>
          <div className="detail-actions">
            <button className="button button-quiet" type="button" onClick={() => setModalOpen(true)}>Edit incident</button>
            <button className="button button-danger" type="button" onClick={handleDelete}>Delete</button>
          </div>
        </header>
        <div className="detail-section">
          <h3>Description</h3>
          <p className="detail-description">{incident.description}</p>
        </div>
        <div className="detail-timestamps">
          <div><span>Created</span><strong>{formatDate(incident.createdAt)}</strong></div>
          <div><span>Last updated</span><strong>{formatDate(incident.updatedAt)}</strong></div>
        </div>
      </section>
      {modalOpen && <IncidentModal incident={incident} onClose={() => setModalOpen(false)} />}
    </>
  )
}
