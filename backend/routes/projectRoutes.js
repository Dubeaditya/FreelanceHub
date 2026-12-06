import express from 'express'
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getMyProjects
} from '../controllers/projectController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public routes
router.get('/', getProjects)

// Protected client routes
router.get('/my-projects', protect, getMyProjects)
router.post('/', protect, createProject)
router.put('/:id', protect, updateProject)
router.delete('/:id', protect, deleteProject)

// Public single project route
router.get('/:id', getProjectById)

export default router
