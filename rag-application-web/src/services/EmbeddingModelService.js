import ApiHttpClient from "../middleware/ApiHttpClient";

export const EmbeddingModelService = {
  // Get all EmbeddingModels
  getAllEmbeddingModels: () => ApiHttpClient.get('/api/v1/embedding-models'),
  
  // Get single EmbeddingModel by ID
  getEmbeddingModelById: (id) => ApiHttpClient.get(`/api/v1/embedding-models/${id}`),
  
  // Create new EmbeddingModel
  createEmbeddingModel: (EmbeddingModelData) => ApiHttpClient.post('/api/v1/embedding-models', EmbeddingModelData),
  
  // Update EmbeddingModel
  updateEmbeddingModel: (id, EmbeddingModelData) => ApiHttpClient.put(`/api/v1/embedding-models/${id}`, EmbeddingModelData),
  
  // Delete EmbeddingModel
  deleteEmbeddingModel: (id) => ApiHttpClient.delete(`/api/v1/embedding-models/${id}`),
};