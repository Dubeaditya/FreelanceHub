import API from './api'

// Submit a project application
export const submitApplication = async (applicationData) => {
  const response = await API.post('/applications', applicationData)
  return response.data
}

// Get applications submitted by the logged-in freelancer
export const getMyApplications = async () => {
  const response = await API.get('/applications/my-applications')
  return response.data.applications
}

// Get applications received for a client's project
export const getProjectApplications = async (projectId) => {
  const response = await API.get(`/applications/project/${projectId}`)
  return response.data.applications
}

// Accept or reject an application
export const updateApplicationStatus = async (applicationId, status) => {
  const response = await API.put(`/applications/${applicationId}/status`, {
    status
  })

  return response.data
}
