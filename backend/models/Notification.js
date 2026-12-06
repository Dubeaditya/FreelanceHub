
import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    type: {
      type: String,
      enum: [
        'New Application',
        'Application Accepted',
        'Application Rejected'
      ],
      required: true
    },

    message: {
      type: String,
      required: true
    },

    relatedProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project'
    },

    relatedApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    },

    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
)

const Notification = mongoose.model('Notification', notificationSchema)

export default Notification
