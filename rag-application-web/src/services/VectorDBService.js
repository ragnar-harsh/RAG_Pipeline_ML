import ApiHttpClient from "../middleware/ApiHttpClient";

export const VectorDbService = {
  // Get all VectorDbs
  getAllVectorDbs: () => ApiHttpClient.get('/api/v1/vector-dbs'),
  
  // Get single VectorDb by ID
  getVectorDbById: (id) => ApiHttpClient.get(`/api/v1/vector-dbs/${id}`),
  
  // Create new VectorDb
  createVectorDb: (VectorDbData) => ApiHttpClient.post('/api/v1/vector-dbs', VectorDbData),
  
  // Update VectorDb
  updateVectorDb: (id, VectorDbData) => ApiHttpClient.put(`/api/v1/vector-dbs/${id}`, VectorDbData),
  
  // Delete VectorDb
  deleteVectorDb: (id) => ApiHttpClient.delete(`/api/v1/vector-dbs/${id}`),
};