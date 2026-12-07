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

    // generateAnswerStream: (payload) =>
    //     ApiHttpClient.post('/api/v1/RAG/query/stream', payload, {
    //     responseType: 'stream',
    //     headers: {
    //         Accept: 'text/event-stream',
    //     },
    // }),

    generateAnswerStream: async (payload, { signal } = {}) => {
        
        const baseURL = import.meta.env.REACT_APP_API_URL || 'http://ragnar:8000';

        const response = await fetch(`${baseURL}/api/v1/RAG/query/stream`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
        },
        body: JSON.stringify(payload),
        signal, // pass an AbortController signal to cancel on unmount
        });

        if (!response.ok) {
        // Try to read the error body for a useful message
        let detail = `Request failed (${response.status})`;
        try {
            const text = await response.text();
            if (text) detail += `: ${text}`;
        } catch { /* ignore */ }
        throw new Error(detail);
        }
        if (!response.body) {
        throw new Error('Response body is null — streaming not supported');
        }
        return response;
    },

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