import express from 'express'

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification
} from '../controllers/notificationController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// All notification routes require authentication
router.use(protect)

// Get all notifications
router.get('/', getMyNotifications)

// Mark all notifications as read
router.put('/mark-all-read', markAllNotificationsAsRead)

// Mark one notification as read
router.put('/:id/read', markNotificationAsRead)

// Delete notification
router.delete('/:id', deleteNotification)

export default router
