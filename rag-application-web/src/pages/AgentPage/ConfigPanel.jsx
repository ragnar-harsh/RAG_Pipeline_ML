// components/ConfigPanel.jsx
import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Divider,
  Chip,
  Slider,
  FormControlLabel,
  Switch,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Description as FileIcon,
  Delete as DeleteIcon,
  Settings as SettingsIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  InsertDriveFile as PdfIcon,
} from '@mui/icons-material';

const ConfigPanel = ({ selectedAgent, onClose }) => {
  const [documents, setDocuments] = useState([
    { id: 1, name: 'product_manual.pdf', size: '2.4 MB', status: 'ready', agent: 'general' },
    { id: 2, name: 'api_documentation.pdf', size: '1.8 MB', status: 'ready', agent: 'general' },
    { id: 3, name: 'research_paper_2024.pdf', size: '5.2 MB', status: 'processing', agent: 'research' },
  ]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [chunkSize, setChunkSize] = useState(512);
  const [useHybridSearch, setUseHybridSearch] = useState(true);

  const agentNames = {
    general: 'General Assistant',
    research: 'Research Agent',
    code: 'Code Assistant',
    legal: 'Legal Advisor',
  };

  const agentDocuments = documents.filter(doc => doc.agent === selectedAgent);

  const handleFileUpload = (event) => {
    const files = event.target.files;
    if (!files.length) return;

    setUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          // Add new document
          const newDoc = {
            id: Date.now(),
            name: files[0].name,
            size: `${(files[0].size / 1024 / 1024).toFixed(1)} MB`,
            status: 'ready',
            agent: selectedAgent,
          };
          setDocuments(prev => [...prev, newDoc]);
          return 0;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleDelete = (id) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
      {/* Header */}
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h6"
          sx={{
            background: 'linear-gradient(45deg, #ff00e5, #ff0088)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 700,
            mb: 0.5,
          }}
        >
          Configuration
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
          Documents for {agentNames[selectedAgent]}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 2 }} />

      {/* Upload Section */}
      <Box sx={{ mb: 3 }}>
        <input
          accept=".pdf,.txt,.doc,.docx,.md"
          style={{ display: 'none' }}
          id="file-upload"
          type="file"
          onChange={handleFileUpload}
          multiple
        />
        <label htmlFor="file-upload">
          <Button
            fullWidth
            variant="outlined"
            component="span"
            startIcon={<UploadIcon />}
            disabled={uploading}
            sx={{
              borderColor: 'rgba(255, 0, 229, 0.5)',
              color: '#ff00e5',
              borderStyle: 'dashed',
              py: 2,
              '&:hover': {
                borderColor: '#ff00e5',
                background: 'rgba(255, 0, 229, 0.1)',
                boxShadow: '0 0 20px rgba(255, 0, 229, 0.3)',
              },
            }}
          >
            {uploading ? 'Uploading...' : 'Upload Documents'}
          </Button>
        </label>
        {uploading && (
          <Box sx={{ mt: 1 }}>
            <LinearProgress
              variant="determinate"
              value={uploadProgress}
              sx={{
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(90deg, #ff00e5, #00e5ff)',
                },
              }}
            />
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 0.5 }}>
              {uploadProgress}% uploaded
            </Typography>
          </Box>
        )}
      </Box>

      {/* Documents List */}
      <Box sx={{ flex: 1, overflow: 'auto', mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, color: 'rgba(255,255,255,0.7)' }}>
          Uploaded Documents ({agentDocuments.length})
        </Typography>
        {agentDocuments.length === 0 ? (
          <Alert
            severity="info"
            sx={{
              background: 'rgba(0, 229, 255, 0.1)',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              '& .MuiAlert-icon': { color: '#00e5ff' },
            }}
          >
            No documents uploaded for this agent yet.
          </Alert>
        ) : (
          <List dense>
            {agentDocuments.map((doc) => (
              <ListItem
                key={doc.id}
                sx={{
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: 1,
                  mb: 0.5,
                  border: '1px solid rgba(255,255,255,0.1)',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255, 0, 229, 0.3)',
                  },
                }}
                secondaryAction={
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() => handleDelete(doc.id)}
                    sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#ff4444' } }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <PdfIcon
                    fontSize="small"
                    sx={{ color: doc.status === 'ready' ? '#00e5ff' : '#ffaa00' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={doc.name}
                  primaryTypographyProps={{
                    variant: 'body2',
                    noWrap: true,
                    sx: { fontSize: '0.8rem' },
                  }}
                  secondary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                        {doc.size}
                      </Typography>
                      {doc.status === 'ready' ? (
                        <Chip
                          icon={<CheckIcon sx={{ fontSize: '12px' }} />}
                          label="Ready"
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.65rem',
                            background: 'rgba(0, 255, 136, 0.1)',
                            color: '#00ff88',
                          }}
                        />
                      ) : (
                        <Chip
                          label="Processing"
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.65rem',
                            background: 'rgba(255, 170, 0, 0.1)',
                            color: '#ffaa00',
                          }}
                        />
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 2 }} />

      {/* RAG Settings */}
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'rgba(255,255,255,0.7)' }}>
          RAG Settings
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
            Chunk Size: {chunkSize}
          </Typography>
          <Slider
            value={chunkSize}
            onChange={(e, val) => setChunkSize(val)}
            min={128}
            max={2048}
            step={128}
            sx={{
              color: '#00e5ff',
              '& .MuiSlider-thumb': {
                boxShadow: '0 0 10px rgba(0, 229, 255, 0.5)',
              },
            }}
          />
        </Box>

        <FormControlLabel
          control={
            <Switch
              checked={useHybridSearch}
              onChange={(e) => setUseHybridSearch(e.target.checked)}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#ff00e5' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  background: '#ff00e5',
                },
              }}
            />
          }
          label={
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
              Hybrid Search
            </Typography>
          }
        />
      </Box>
    </Box>
  );
};

export default ConfigPanel;