import express from 'express'

import {
  sendMessage,
  getConversation,
  getConversations,
  markAsRead
} from '../controllers/messageController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// All messaging routes require authentication
router.use(protect)

// Send a message
router.post('/', sendMessage)

// Get all inbox conversations
router.get('/conversations', getConversations)

// Get conversation with a particular user
router.get('/conversation/:userId', getConversation)

// Mark messages from a particular user as read
router.put('/read/:userId', markAsRead)

export default router
