import React, { useState, useEffect } from 'react';
import axios from 'axios';
import HealthCheckService from '../services/HealthCheckService';
import { toast } from 'sonner';

function HealthCheckComponent() {
  const [apiStatus, setApiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    testApiConnection();
  }, []);

  const testApiConnection = async () => {
    try {
      setLoading(true);
      // Test health endpoint
    //   const response = await axios.get('http://localhost:8000/api/health');
      const response = await HealthCheckService.HealthCheck();
      setApiStatus(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to connect to FastAPI backend');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestClick = async () => {
    try {
      const response = await HealthCheckService.Test();
    //   const response = await axios.get('http://localhost:8000/api/test');
      toast.success(`API Response: ${response.data.data}`);
    } catch (err) {
      toast.error('Error connecting to API');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>React + FastAPI Test</h1>
      
      {loading ? (
        <p>Testing connection...</p>
      ) : error ? (
        <div style={{ color: 'red' }}>
          <p>❌ {error}</p>
          <p>Make sure FastAPI is running on port 8000</p>
        </div>
      ) : (
        <div style={{ color: 'green' }}>
          <p>✅ {apiStatus?.message}</p>
          <p>Status: {apiStatus?.status}</p>
          <p>Timestamp: {apiStatus?.timestamp}</p>
        </div>
      )}

      <button 
        onClick={handleTestClick}
        style={{ 
          marginTop: '20px',
          padding: '10px 20px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Test API Connection
      </button>
    </div>
  );
}

export default HealthCheckComponent;