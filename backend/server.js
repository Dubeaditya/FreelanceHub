
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import healthRoutes from './routes/healthRoutes.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import projectRoutes from './routes/projectRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import messageRoutes from './routes/messageRoutes.js'

import connectDB from './config/db.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

// API routes
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/messages', messageRoutes)

// Home route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to FreelanceHub Backend'
  })
})

// Start server after MongoDB connection
const startServer = async () => {
  try {
    await connectDB()

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log(`FreelanceHub server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
