
import express from 'express'

import {
  getMyProfile,
  updateMyProfile,
  getPublicProfile
} from '../controllers/userController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Protected profile routes
router.get('/me', protect, getMyProfile)
router.put('/me', protect, updateMyProfile)

// Public freelancer profile
router.get('/:id', getPublicProfile)

export default router
