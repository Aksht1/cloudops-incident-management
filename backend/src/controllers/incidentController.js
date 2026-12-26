import Incident, {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
} from '../models/Incident.js'
import { validateIncidentInput } from '../utils/validateIncident.js'

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function listIncidents(req, res) {
  const filter = {}
  const { severity, status, search } = req.query

  if (severity) {
    if (!INCIDENT_SEVERITIES.includes(severity)) {
      return res.status(400).json({ error: 'Invalid severity filter' })
    }
    filter.severity = severity
  }
  if (status) {
    if (!INCIDENT_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status filter' })
    }
    filter.status = status
  }
  if (search?.trim()) {
    const term = new RegExp(escapeRegex(search.trim()), 'i')
    filter.$or = [{ title: term }, { description: term }]
  }

  const incidents = await Incident.find(filter).sort({ updatedAt: -1 })
  res.json({ incidents })
}

export async function getIncidentStats(_req, res) {
  const [total, byStatus, bySeverity] = await Promise.all([
    Incident.countDocuments(),
    Incident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Incident.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
  ])
  const counts = (values, options) =>
    Object.fromEntries(options.map((key) => [
      key,
      values.find((item) => item._id === key)?.count ?? 0,
    ]))

  res.json({
    total,
    byStatus: counts(byStatus, INCIDENT_STATUSES),
    bySeverity: counts(bySeverity, INCIDENT_SEVERITIES),
  })
}

export async function getIncident(req, res) {
  const incident = await Incident.findById(req.params.id)
  if (!incident) return res.status(404).json({ error: 'Incident not found' })
  res.json({ incident })
}

export async function createIncident(req, res) {
  const { errors, value } = validateIncidentInput(req.body)
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Validation failed', details: errors })
  }

  const incident = await Incident.create(value)
  res.status(201).json({ incident })
}

export async function updateIncident(req, res) {
  const { errors, value } = validateIncidentInput(req.body, { partial: true })
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Validation failed', details: errors })
  }

  const incident = await Incident.findByIdAndUpdate(req.params.id, value, {
    new: true,
    runValidators: true,
  })
  if (!incident) return res.status(404).json({ error: 'Incident not found' })
  res.json({ incident })
}

export async function deleteIncident(req, res) {
  const incident = await Incident.findByIdAndDelete(req.params.id)
  if (!incident) return res.status(404).json({ error: 'Incident not found' })
  res.status(204).end()
}
