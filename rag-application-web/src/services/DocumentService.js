import ApiHttpClient from "../middleware/ApiHttpClient";

export const DocumentService = {

//   ingestDocument: (agentId, data) => ApiHttpClient.post('/api/v1/RAG/ingest?agent_id='+ agentId, data),

    ingestDocument: (agentId, data, config = {}) =>
    ApiHttpClient.post(`/api/v1/RAG/ingest?agent_id=${agentId}`, data, config),

     // Get Documents based on Agent ID
    getAgentDocuments: (agentId) =>
        ApiHttpClient.get(`/api/v1/documents/agent/${agentId}`),


     // Generate answer from RAG
    generateAnswer: (payload) =>
        ApiHttpClient.post(`/api/v1/RAG/query`, payload),

    // Get all Documents
    getAllDocuments: () => ApiHttpClient.get('/api/v1/documents'),
    
    // Get single Document by ID
    getDocumentById: (id) => ApiHttpClient.get(`/api/v1/documents/${id}`),
    
    // Create new Document
    createDocument: (DocumentData) => ApiHttpClient.post('/api/v1/documents', DocumentData),
    
    // Update Document
    updateDocument: (id, DocumentData) => ApiHttpClient.put(`/api/v1/documents/${id}`, DocumentData),
    
    // Delete project
    deleteDocument: (id) => ApiHttpClient.delete(`/api/v1/documents/${id}`),
};