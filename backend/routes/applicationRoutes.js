import express from 'express'

import {
  applyForProject,
  getMyApplications,
  getProjectApplications,
  updateApplicationStatus
} from '../controllers/applicationController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// All application routes require login
router.use(protect)

// Freelancer routes
router.post('/', applyForProject)
router.get('/my-applications', getMyApplications)

// Client routes
router.get('/project/:projectId', getProjectApplications)
router.put('/:id/status', updateApplicationStatus)

export default router
