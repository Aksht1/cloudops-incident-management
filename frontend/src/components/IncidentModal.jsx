import { useEffect, useState } from 'react'
import { SEVERITIES, STATUSES } from '../services/incidents.js'
import useIncidents from '../hooks/useIncidents.js'

const EMPTY_FORM = { title: '', description: '', severity: 'Medium', status: 'Open' }

export default function IncidentModal({ incident, onClose }) {
  const { saveIncident } = useIncidents()
  const [form, setForm] = useState(incident ? {
    title: incident.title,
    description: incident.description,
    severity: incident.severity,
    status: incident.status,
  } : EMPTY_FORM)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, saving])

  function update(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!form.title.trim() || !form.description.trim()) {
      setError('Incident title and description are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await saveIncident(incident, {
        title: form.title.trim(),
        description: form.description.trim(),
        severity: form.severity,
        status: form.status,
      })
      onClose()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <section className="incident-modal" role="dialog" aria-modal="true" aria-labelledby="incident-modal-title">
        <header className="modal-header">
          <div>
            <span className="eyebrow">{incident ? 'UPDATE RECORD' : 'NEW RECORD'}</span>
            <h2 id="incident-modal-title">{incident ? 'Edit incident' : 'Create incident'}</h2>
            <p>{incident ? 'Update the incident details below.' : 'Provide the details so your team can respond.'}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} disabled={saving} aria-label="Close dialog">×</button>
        </header>
        <form className="incident-form" onSubmit={submit}>
          <label>
            Incident title <span className="required-mark">*</span>
            <input name="title" value={form.title} onChange={update} maxLength={120} placeholder="e.g. API latency in us-east-1" required autoFocus />
          </label>
          <label>
            Description <span className="required-mark">*</span>
            <textarea name="description" value={form.description} onChange={update} maxLength={2000} rows={5} placeholder="Describe the impact and what you've observed..." required />
          </label>
          <div className="form-row">
            <label>
              Severity
              <select name="severity" value={form.severity} onChange={update}>
                {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
              </select>
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={update}>
                {STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <footer className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : incident ? 'Save changes' : 'Create Incident'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
