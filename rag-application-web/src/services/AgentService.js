import ApiHttpClient from "../middleware/ApiHttpClient";

export const AgentService = {
  // Get all Agents
  getAllAgents: () => ApiHttpClient.get('/api/v1/agents'),
  
  // Get single Agent by ID
  getAgentById: (id) => ApiHttpClient.get(`/api/v1/agents/${id}`),
  
  // Create new Agent
  createAgent: (agentData) => ApiHttpClient.post('/api/v1/agents', agentData),
  
  // Update Agent
  updateAgent: (id, agentData) => ApiHttpClient.put(`/api/v1/agents/${id}`, agentData),
  
  // Delete project
  deleteAgent: (id) => ApiHttpClient.delete(`/api/v1/agents/${id}`),
};