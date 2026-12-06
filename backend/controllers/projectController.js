import Project from '../models/Project.js'

// Get all open projects
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ status: 'Open' })
      .populate('client', 'name email')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: projects.length,
      projects
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Get single project
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email')

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      })
    }

    res.status(200).json({
      success: true,
      project
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid project ID'
    })
  }
}

// Create project (clients only)
export const createProject = async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can create projects'
      })
    }

    const {
      title,
      description,
      category,
      skills,
      budget,
      experience,
      deadline
    } = req.body

    if (!title || !description || !category || budget === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, category and budget'
      })
    }

    const project = await Project.create({
      title,
      description,
      category,
      skills: skills || [],
      budget,
      experience: experience || 'Beginner',
      deadline,
      client: req.user._id
    })

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}

// Update own project (clients only)
export const updateProject = async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can update projects'
      })
    }

    const project = await Project.findById(req.params.id)

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      })
    }

    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own projects'
      })
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'skills',
      'budget',
      'experience',
      'deadline',
      'status'
    ]

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field]
      }
    })

    const updatedProject = await project.save()

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      project: updatedProject
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}

// Delete own project (clients only)
export const deleteProject = async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can delete projects'
      })
    }

    const project = await Project.findById(req.params.id)

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      })
    }

    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own projects'
      })
    }

    await project.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}

// Get projects created by logged-in client
export const getMyProjects = async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can view their posted projects'
      })
    }

    const projects = await Project.find({
      client: req.user._id
    }).sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: projects.length,
      projects
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
