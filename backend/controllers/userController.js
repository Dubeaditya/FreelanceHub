
import User from '../models/User.js'

// ========================================
// GET LOGGED-IN USER PROFILE
// GET /api/users/me
// ========================================
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      user
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}


// ========================================
// UPDATE LOGGED-IN USER PROFILE
// PUT /api/users/me
// ========================================
export const updateMyProfile = async (req, res) => {
  try {
    const {
      name,
      title,
      location,
      bio,
      skills,
      hourlyRate,
      profileImage,
      github,
      linkedin,
      portfolio
    } = req.body

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update basic information
    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name cannot be empty'
        })
      }

      user.name = name.trim()
    }

    if (title !== undefined) {
      user.title = title.trim()
    }

    if (location !== undefined) {
      user.location = location.trim()
    }

    if (bio !== undefined) {
      user.bio = bio
    }

    // Update skills
    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return res.status(400).json({
          success: false,
          message: 'Skills must be an array'
        })
      }

      user.skills = skills
    }

    // Update hourly rate
    if (hourlyRate !== undefined) {
      const rate = Number(hourlyRate)

      if (!Number.isFinite(rate) || rate < 0) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid hourly rate'
        })
      }

      user.hourlyRate = rate
    }

    // Update profile photo
    if (profileImage !== undefined) {
      user.profileImage = profileImage
    }

    // Update social links
    if (github !== undefined) {
      user.github = github.trim()
    }

    if (linkedin !== undefined) {
      user.linkedin = linkedin.trim()
    }

    if (portfolio !== undefined) {
      user.portfolio = portfolio.trim()
    }

    const updatedUser = await user.save()

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}


// ========================================
// GET PUBLIC FREELANCER PROFILE
// GET /api/users/:id
// ========================================
export const getPublicProfile = async (req, res) => {
  try {
    const freelancer = await User.findOne({
      _id: req.params.id,
      role: 'freelancer'
    }).select(
      'name role profileImage title location bio skills hourlyRate github linkedin portfolio createdAt'
    )

    if (!freelancer) {
      return res.status(404).json({
        success: false,
        message: 'Freelancer profile not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Freelancer profile fetched successfully',
      user: freelancer
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
