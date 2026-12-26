export const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/incidents`

export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical']
export const STATUSES = ['Open', 'In Progress', 'Resolved']

export async function request(url, options) {
  const response = await fetch(url, options)
  const data = response.status === 204 ? null : await response.json()
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`)
  }
  return data
}

export function getIncidents(filters = {}, options = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  const query = params.toString()
  return request(`${API_URL}${query ? `?${query}` : ''}`, options)
}

export function getIncident(id, options = {}) {
  return request(`${API_URL}/${encodeURIComponent(id)}`, options)
}

export function getIncidentStats(options = {}) {
  return request(`${API_URL}/stats`, options)
}

export function createIncident(values) {
  return request(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })
}

export function updateIncident(id, values) {
  return request(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })
}

export function deleteIncident(id) {
  return request(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
