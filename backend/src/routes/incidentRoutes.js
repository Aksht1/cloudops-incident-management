import { Router } from 'express'
import {
  createIncident,
  deleteIncident,
  getIncident,
  getIncidentStats,
  listIncidents,
  updateIncident,
} from '../controllers/incidentController.js'

const router = Router()

router.get('/stats', getIncidentStats)
router.route('/').get(listIncidents).post(createIncident)
router
  .route('/:id')
  .get(getIncident)
  .put(updateIncident)
  .patch(updateIncident)
  .delete(deleteIncident)

export default router
