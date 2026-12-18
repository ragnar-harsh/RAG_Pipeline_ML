import ApiHttpClient from "../middleware/ApiHttpClient";

export const LLMModelService = {
  // Get all LLMModels
  getAllLLMModels: () => ApiHttpClient.get('/api/v1/llm-models'),
  
  // Get single LLMModel by ID
  getLLMModelById: (id) => ApiHttpClient.get(`/api/v1/llm-models/${id}`),
  
  // Create new LLMModel
  createLLMModel: (LLMModelData) => ApiHttpClient.post('/api/v1/llm-models', LLMModelData),
  
  // Update LLMModel
  updateLLMModel: (id, LLMModelData) => ApiHttpClient.put(`/api/v1/llm-models/${id}`, LLMModelData),
  
  // Delete LLMModel
  deleteLLMModel: (id) => ApiHttpClient.delete(`/api/v1/llm-models/${id}`),
};