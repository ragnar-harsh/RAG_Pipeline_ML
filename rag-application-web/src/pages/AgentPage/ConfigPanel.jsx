import React, { useState, useEffect, useCallback } from 'react';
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
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  ChevronRight as ChevronRightIcon,
  InsertDriveFile as PdfIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

import { DocumentService } from '../../services/DocumentService'; // adjust path
import { toast } from '../../components/toast/ToastProvider';
import DeleteConfirmation from '../../components/common/DeleteConfirmation'; // adjust path

/** Format bytes -> human readable */
const formatBytes = (bytes) => {
  if (!bytes || Number.isNaN(Number(bytes))) return '—';
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
};

/** Format ISO timestamp -> short local date */
const formatDate = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

/** Map a backend document -> UI shape */
const mapDoc = (d) => ({
  id: d.id ?? d.document_id,
  documentId: d.document_id,
  name: d.file_name ?? d.title ?? 'Untitled',
  size: formatBytes(d.file_size_bytes),
  status: d.isActive === false ? 'inactive' : 'ready',
  createdAt: d.created_at,
  type: d.file_type,
});

const ConfigPanel = ({ agentId, projectId, projectName, onClose }) => {
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docsError, setDocsError] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  const [chunkSize, setChunkSize] = useState(512);
  const [useHybridSearch, setUseHybridSearch] = useState(true);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null); // doc | null
  const [deleting, setDeleting] = useState(false);

  // ---- Load documents for this agent ----
  const loadDocuments = useCallback(async () => {
    if (!agentId) {
      setDocuments([]);
      return;
    }
    setLoadingDocs(true);
    setDocsError(null);
    try {
      const res = await DocumentService.getAgentDocuments(agentId);
      const list = res?.data?.data ?? res?.data ?? [];
      setDocuments(Array.isArray(list) ? list.map(mapDoc) : []);
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to load documents';
      setDocsError(msg);
      toast.error('Failed to load documents', msg);
    } finally {
      setLoadingDocs(false);
    }
  }, [agentId]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // ---- Upload ----
  const handleFileUpload = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      if (!file || !agentId) return;

      const formData = new FormData();
      formData.append('file', file);
      formData.append(
        'project_name',
        projectName || `project_${projectId ?? 'default'}`
      );

      setUploading(true);
      setUploadProgress(0);
      setUploadError(null);

      try {
        await DocumentService.ingestDocument(agentId, formData, {
          onUploadProgress: (e) => {
            if (e.total) {
              setUploadProgress(Math.round((e.loaded * 100) / e.total));
            }
          },
        });
        toast.success(`"${file.name}" ingested successfully`);
        await loadDocuments();
      } catch (err) {
        const msg =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          'Upload failed';
        setUploadError(msg);
        toast.error('Upload failed', msg);
      } finally {
        setUploading(false);
        setUploadProgress(0);
        event.target.value = '';
      }
    },
    [agentId, projectId, projectName, loadDocuments]
  );

  // ---- Delete (opens confirmation dialog) ----
  const handleDelete = (doc) => {
    setDeleteTarget(doc);
  };

  // ---- Actual delete after confirmation ----
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await DocumentService.deleteDocument(deleteTarget.id);

      if (res?.data?.success) {
        toast.success(res?.data?.message || 'Document deleted successfully');
        setDocuments((prev) => prev.filter((doc) => doc.id !== deleteTarget.id));
        setDeleteTarget(null);
      } else {
        toast.error(res?.data?.message || 'Failed to delete document');
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || 'An error occurred while deleting'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
        overflow: 'hidden', // outer never scrolls
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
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
            Documents for Agent&nbsp;#{agentId ?? '—'}
          </Typography>
        </Box>

        <Tooltip title="Refresh">
          <span>
            <IconButton
              size="small"
              onClick={loadDocuments}
              disabled={loadingDocs || !agentId}
              sx={{
                color: '#00e5ff',
                background: 'rgba(0,229,255,0.08)',
                border: '1px solid rgba(0,229,255,0.25)',
                '&:hover': { background: 'rgba(0,229,255,0.18)' },
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        {onClose && (
          <Tooltip title="Close configuration">
            <IconButton
              size="small"
              onClick={onClose}
              aria-label="Close configuration panel"
              sx={{
                color: '#fff',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.15)',
                '&:hover': {
                  background: 'rgba(255,0,229,0.2)',
                  borderColor: 'rgba(255,0,229,0.5)',
                  boxShadow: '0 0 16px rgba(255,0,229,0.4)',
                },
              }}
            >
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 2 }} />

      {/* Upload */}
      <Box sx={{ mb: 3 }}>
        <input
          accept=".pdf"
          style={{ display: 'none' }}
          id={`file-upload-${agentId}`}
          type="file"
          onChange={handleFileUpload}
        />
        <label htmlFor={`file-upload-${agentId}`}>
          <Button
            fullWidth
            variant="outlined"
            component="span"
            startIcon={<UploadIcon />}
            disabled={uploading || !agentId}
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
            {uploading ? 'Uploading…' : 'Upload PDF'}
          </Button>
        </label>

        {uploading && (
          <Box sx={{ mt: 1 }}>
            <LinearProgress
              variant={uploadProgress > 0 ? 'determinate' : 'indeterminate'}
              value={uploadProgress}
              sx={{
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(90deg, #ff00e5, #00e5ff)',
                },
              }}
            />
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 0.5 }}>
              {uploadProgress > 0 ? `${uploadProgress}% uploaded` : 'Processing document…'}
            </Typography>
          </Box>
        )}

        {uploadError && (
          <Alert
            severity="error"
            onClose={() => setUploadError(null)}
            sx={{
              mt: 1.5,
              background: 'rgba(255,60,90,0.1)',
              border: '1px solid rgba(255,60,90,0.3)',
              '& .MuiAlert-icon': { color: '#ff5c8a' },
            }}
          >
            {uploadError}
          </Alert>
        )}
      </Box>

      {/* Documents List — the ONLY scroll area */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          mb: 2,
          pr: 0.5,
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,0,229,0.35) transparent',
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255,0,229,0.25)',
            borderRadius: 4,
            border: '2px solid transparent',
            backgroundClip: 'content-box',
            transition: 'background 0.2s',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'rgba(255,0,229,0.55)',
            backgroundClip: 'content-box',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Uploaded Documents ({documents.length})
          </Typography>
          {loadingDocs && <CircularProgress size={14} sx={{ color: '#00e5ff' }} />}
        </Box>

        {docsError && (
          <Alert
            severity="error"
            onClose={() => setDocsError(null)}
            sx={{
              mb: 1,
              background: 'rgba(255,60,90,0.1)',
              border: '1px solid rgba(255,60,90,0.3)',
              '& .MuiAlert-icon': { color: '#ff5c8a' },
            }}
          >
            {docsError}
          </Alert>
        )}

        {!loadingDocs && !docsError && documents.length === 0 ? (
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
            {documents.map((doc) => (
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
                    onClick={() => handleDelete(doc)}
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                        {doc.size}
                      </Typography>
                      {doc.createdAt && (
                        <>
                          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.25)' }}>
                            ·
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                            {formatDate(doc.createdAt)}
                          </Typography>
                        </>
                      )}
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
                          label={doc.status}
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

      {/* Delete confirmation dialog */}
      <DeleteConfirmation
        open={!!deleteTarget}
        onClose={() => (!deleting ? setDeleteTarget(null) : null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete document?"
        itemName={deleteTarget?.name}
        message="This will permanently remove the document and its embeddings from this agent. This action cannot be undone."
      />
    </Box>
  );
};

export default ConfigPanel;