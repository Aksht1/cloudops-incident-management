import cors from 'cors'
import express from 'express'
import incidentRoutes from './routes/incidentRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

const app = express()
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: allowedOrigin }))
app.use(express.json({ limit: '32kb' }))
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/incidents', incidentRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
