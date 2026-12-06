import API from './api'

// Get all available projects
export const getAllProjects = async () => {
  const response = await API.get('/projects')
  return response.data.projects
}

// Get a single project
export const getProjectById = async (projectId) => {
  const response = await API.get(`/projects/${projectId}`)
  return response.data.project
}

// Create a new project
export const createProject = async (projectData) => {
  const response = await API.post('/projects', projectData)
  return response.data.project
}

// Get projects posted by logged-in client
export const getMyProjects = async () => {
  const response = await API.get('/projects/my-projects')
  return response.data.projects
}

// Update a project
export const updateProject = async (projectId, projectData) => {
  const response = await API.put(`/projects/${projectId}`, projectData)
  return response.data.project
}

// Delete a project
export const deleteProject = async (projectId) => {
  const response = await API.delete(`/projects/${projectId}`)
  return response.data
}
