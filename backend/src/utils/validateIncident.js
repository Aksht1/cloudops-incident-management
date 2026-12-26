import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from '../models/Incident.js'

const allowedFields = new Set(['title', 'description', 'severity', 'status'])

export function validateIncidentInput(input, { partial = false } = {}) {
  const errors = {}
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { errors: { body: 'Request body must be an object' }, value: {} }
  }

  for (const field of Object.keys(input)) {
    if (!allowedFields.has(field)) {
      errors[field] = 'Field is not allowed'
    }
  }

  const value = {}
  for (const field of ['title', 'description']) {
    if (!(field in input)) {
      if (!partial) errors[field] = `${field} is required`
      continue
    }
    if (typeof input[field] !== 'string' || !input[field].trim()) {
      errors[field] = `${field} must be a non-empty string`
      continue
    }
    const maxLength = field === 'title' ? 120 : 2000
    if (input[field].trim().length > maxLength) {
      errors[field] = `${field} must be ${maxLength} characters or fewer`
      continue
    }
    value[field] = input[field].trim()
  }

  if ('severity' in input) {
    if (!INCIDENT_SEVERITIES.includes(input.severity)) {
      errors.severity = `severity must be one of: ${INCIDENT_SEVERITIES.join(', ')}`
    } else {
      value.severity = input.severity
    }
  } else if (!partial) {
    value.severity = 'Medium'
  }

  if ('status' in input) {
    if (!INCIDENT_STATUSES.includes(input.status)) {
      errors.status = `status must be one of: ${INCIDENT_STATUSES.join(', ')}`
    } else {
      value.status = input.status
    }
  } else if (!partial) {
    value.status = 'Open'
  }

  if (partial && Object.keys(value).length === 0 && Object.keys(errors).length === 0) {
    errors.body = 'Provide at least one incident field to update'
  }

  return { errors, value }
}
