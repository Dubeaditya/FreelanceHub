import mongoose from 'mongoose'
import Message from '../models/Message.js'
import User from '../models/User.js'
import Project from '../models/Project.js'

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, projectId, text } = req.body

    if (!receiverId || !text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Receiver and message text are required'
      })
    }

    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid receiver ID'
      })
    }

    if (receiverId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a message to yourself'
      })
    }

    const receiver = await User.findById(receiverId)

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      })
    }

    let project = null

    if (projectId) {
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid project ID'
        })
      }

      project = await Project.findById(projectId)

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        })
      }

      const senderIsClient =
        project.client.toString() === req.user._id.toString()

      const receiverIsClient =
        project.client.toString() === receiverId.toString()

      if (!senderIsClient && !receiverIsClient) {
        return res.status(403).json({
          success: false,
          message: 'This conversation is not related to the selected project'
        })
      }
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      project: project?._id || null,
      text: text.trim()
    })

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name profileImage role')
      .populate('receiver', 'name profileImage role')
      .populate('project', 'title')

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: populatedMessage
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Get conversation with another user
export const getConversation = async (req, res) => {
  try {
    const { userId } = req.params

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      })
    }

    const otherUser = await User.findById(userId).select(
      'name profileImage role title'
    )

    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id }
      ]
    })
      .populate('sender', 'name profileImage role')
      .populate('receiver', 'name profileImage role')
      .populate('project', 'title')
      .sort({ createdAt: 1 })

    return res.status(200).json({
      success: true,
      user: otherUser,
      messages
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Get inbox conversations
export const getConversations = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(500)
      .populate('sender', 'name profileImage role')
      .populate('receiver', 'name profileImage role')
      .populate('project', 'title')

    const conversations = new Map()

    for (const message of messages) {
      const isSender = message.sender._id.toString() === req.user._id.toString()

      const otherUser = isSender
        ? message.receiver
        : message.sender

      const otherUserId = otherUser._id.toString()

      if (!conversations.has(otherUserId)) {
        conversations.set(otherUserId, {
          user: otherUser,
          lastMessage: message,
          unreadCount: 0
        })
      }

      if (
        message.receiver._id.toString() === req.user._id.toString() &&
        !message.isRead
      ) {
        conversations.get(otherUserId).unreadCount += 1
      }
    }

    return res.status(200).json({
      success: true,
      conversations: Array.from(conversations.values())
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Mark received messages as read
export const markAsRead = async (req, res) => {
  try {
    const { userId } = req.params

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      })
    }

    await Message.updateMany(
      {
        sender: userId,
        receiver: req.user._id,
        isRead: false
      },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      }
    )

    return res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
