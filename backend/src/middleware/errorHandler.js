export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Route not found' })
}

export function errorHandler(error, _req, res, _next) {
  if (error.name === 'ValidationError') {
    const details = Object.fromEntries(
      Object.entries(error.errors).map(([field, issue]) => [field, issue.message]),
    )
    return res.status(400).json({ error: 'Validation failed', details })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid incident ID' })
  }

  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
}
