import test from 'node:test'
import assert from 'node:assert/strict'
import { validateIncidentInput } from '../src/utils/validateIncident.js'

test('accepts a valid incident and applies defaults', () => {
  const result = validateIncidentInput({
    title: '  API outage ',
    description: ' Requests are failing ',
  })

  assert.deepEqual(result.errors, {})
  assert.deepEqual(result.value, {
    title: 'API outage',
    description: 'Requests are failing',
    severity: 'Medium',
    status: 'Open',
  })
})

test('rejects invalid required fields, enum values, and unknown properties', () => {
  const result = validateIncidentInput({
    title: ' ',
    description: 'Broken',
    severity: 'Urgent',
    extra: true,
  })

  assert.equal(result.errors.title, 'title must be a non-empty string')
  assert.match(result.errors.severity, /severity must be one of/)
  assert.equal(result.errors.extra, 'Field is not allowed')
})

test('partial updates require a provided valid field', () => {
  assert.equal(
    validateIncidentInput({}, { partial: true }).errors.body,
    'Provide at least one incident field to update',
  )
  assert.deepEqual(
    validateIncidentInput({ status: 'Resolved' }, { partial: true }),
    { errors: {}, value: { status: 'Resolved' } },
  )
})

test('rejects oversized incident fields', () => {
  const result = validateIncidentInput({
    title: 'a'.repeat(121),
    description: 'valid',
  })
  assert.equal(result.errors.title, 'title must be 120 characters or fewer')
})
