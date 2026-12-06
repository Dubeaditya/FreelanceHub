
import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Project from '../models/Project.js'
import Notification from '../models/Notification.js'

// Freelancer applies for a project
export const applyForProject = async (req, res) => {
  try {
    if (req.user.role !== 'freelancer') {
      return res.status(403).json({
        success: false,
        message: 'Only freelancers can apply for projects'
      })
    }

    const { projectId, coverLetter } = req.body

    const expectedBudget = Number(
      req.body.expectedBudget ?? req.body.proposedBudget
    )

    if (!projectId || !coverLetter?.trim() || !Number.isFinite(expectedBudget) || expectedBudget < 1) {
      return res.status(400).json({
        success: false,
        message: 'Project ID, cover letter and a valid expected budget are required'
      })
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID'
      })
    }

    const project = await Project.findById(projectId)

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      })
    }

    if (project.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'This project is no longer accepting applications'
      })
    }

    const existingApplication = await Application.findOne({
      project: projectId,
      freelancer: req.user._id
    })

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this project'
      })
    }

    const application = await Application.create({
      project: projectId,
      freelancer: req.user._id,
      coverLetter: coverLetter.trim(),
      expectedBudget
    })

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    })
  } catch (error) {
    const statusCode = error.code === 11000 ? 409 : 400

    return res.status(statusCode).json({
      success: false,
      message: error.code === 11000
        ? 'You have already applied for this project'
        : error.message
    })
  }
}

// Freelancer views their own applications
export const getMyApplications = async (req, res) => {
  try {
    if (req.user.role !== 'freelancer') {
      return res.status(403).json({
        success: false,
        message: 'Only freelancers can view their applications'
      })
    }

    const applications = await Application.find({
      freelancer: req.user._id
    })
      .populate({
        path: 'project',
        populate: {
          path: 'client',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Client views applications for their project
export const getProjectApplications = async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can view project applications'
      })
    }

    const project = await Project.findById(req.params.projectId)

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      })
    }

    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only view applications for your own projects'
      })
    }

    const applications = await Application.find({
      project: project._id
    })
      .populate('freelancer', 'name email bio skills hourlyRate profileImage')
      .populate('project', 'title budget category')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Client accepts or rejects an application
export const updateApplicationStatus = async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can update application status'
      })
    }

    const { status } = req.body

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Accepted or Rejected'
      })
    }

    const application = await Application.findById(req.params.id)

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      })
    }

    const project = await Project.findById(application.project)

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Related project not found'
      })
    }

    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage applications for your own projects'
      })
    }

    if (application.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'This application has already been reviewed'
      })
    }

    application.status = status
    await application.save()

    return res.status(200).json({
      success: true,
      message: `Application ${status.toLowerCase()} successfully`,
      application
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
