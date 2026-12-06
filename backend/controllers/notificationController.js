import Notification from '../models/Notification.js'

// Get logged-in user's notifications
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id
    })
      .populate('sender', 'name profileImage')
      .populate('relatedProject', 'title')
      .sort({ createdAt: -1 })

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    })

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Mark one notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    notification.isRead = true
    await notification.save()

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid notification ID'
    })
  }
}

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false
      },
      {
        $set: { isRead: true }
      }
    )

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Delete one notification
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid notification ID'
    })
  }
}
