import ApiHttpClient from "../middleware/ApiHttpClient";

export const ProjectService = {
  // Get all projects
  getAllProjects: () => ApiHttpClient.get('/api/v1/projects'),
  
  // Get single project by ID
  getProjectById: (id) => ApiHttpClient.get(`/api/v1/projects/${id}`),
  
  // Create new project
  createProject: (projectData) => ApiHttpClient.post('/api/v1/projects', projectData),
  
  // Update project
  updateProject: (id, projectData) => ApiHttpClient.put(`/api/v1/projects/${id}`, projectData),
  
  // Delete project
  deleteProject: (id) => ApiHttpClient.delete(`/api/v1/projects/${id}`),
};