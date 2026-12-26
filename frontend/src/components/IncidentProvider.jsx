import { useCallback, useState } from 'react'
import { createIncident, deleteIncident, getIncidentStats, updateIncident } from '../services/incidents.js'
import IncidentContext from '../contexts/IncidentContext.js'

export function IncidentProvider({ children }) {
  const [refreshKey, setRefreshKey] = useState(0)
  const [toast, setToast] = useState(null)

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), [])
  const notify = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() })
    window.setTimeout(() => setToast(null), 3500)
  }, [])

  const saveIncident = useCallback(async (incident, values) => {
    const result = incident
      ? await updateIncident(incident._id, values)
      : await createIncident(values)
    refresh()
    notify(incident ? 'Incident updated successfully.' : 'Incident created successfully.')
    return result
  }, [notify, refresh])

  const removeIncident = useCallback(async (incident) => {
    await deleteIncident(incident._id)
    refresh()
    notify('Incident deleted successfully.')
  }, [notify, refresh])

  const refreshStats = useCallback((options) => getIncidentStats(options), [])

  return (
    <IncidentContext.Provider value={{ refreshKey, refreshStats, saveIncident, removeIncident, notify }}>
      {children}
      {toast && (
        <div className={`toast toast-${toast.tone}`} role="status" key={toast.id}>
          <span aria-hidden="true">{toast.tone === 'error' ? '!' : '✓'}</span>{toast.message}
        </div>
      )}
    </IncidentContext.Provider>
  )
}
