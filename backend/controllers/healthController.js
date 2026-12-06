export const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FreelanceHub Backend API is working!',
    server: 'Running',
    timestamp: new Date()
  })
}
