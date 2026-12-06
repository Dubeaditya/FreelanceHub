
import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true
    },

    category: {
      type: String,
      required: [true, 'Project category is required'],
      trim: true
    },

    skills: {
      type: [String],
      default: []
    },

    budget: {
      type: Number,
      required: [true, 'Project budget is required'],
      min: [0, 'Budget cannot be negative']
    },

    experience: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Expert'],
      default: 'Beginner'
    },

    deadline: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Completed', 'Closed'],
      default: 'Open'
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
)

const Project = mongoose.model('Project', projectSchema)

export default Project
