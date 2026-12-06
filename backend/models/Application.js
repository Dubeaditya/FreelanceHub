
import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true
    },

    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    coverLetter: {
      type: String,
      required: true,
      trim: true
    },

    expectedBudget: {
      type: Number,
      required: true,
      min: 1
    },

    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
)

// One freelancer can apply only once to a project
applicationSchema.index(
  { project: 1, freelancer: 1 },
  { unique: true }
)

const Application = mongoose.model('Application', applicationSchema)

export default Application
