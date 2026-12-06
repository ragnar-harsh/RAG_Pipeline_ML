import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Divider,
  Paper,
} from '@mui/material';
import {
  Folder,
  Person,
  CalendarToday,
  CheckCircle,
  Pending,
  Cancel,
  Info,
} from '@mui/icons-material';

const statusColors = {
  active: '#69f0ae',
  pending: '#ffd54f',
  completed: '#00e5ff',
  cancelled: '#ff6b6b',
};

const statusLabels = {
  active: 'Active',
  pending: 'Pending',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const statusIcons = {
  active: CheckCircle,
  pending: Pending,
  completed: CheckCircle,
  cancelled: Cancel,
};

export const ProjectDetailsDialog = ({ open, onClose, project }) => {
  if (!project) return null;

  const StatusIcon = statusIcons[project.status] || Info;

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ 
        sx: { 
          backgroundColor: 'rgba(10, 20, 30, 0.95)', 
          backdropFilter: 'blur(20px)', 
          border: '1px solid #00e5ff',
          borderRadius: 4
        } 
      }}
    >
      <DialogTitle sx={{ color: '#00e5ff', borderBottom: '1px solid rgba(0, 229, 255, 0.1)' }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Folder sx={{ fontSize: 32 }} />
          <Typography variant="h5" sx={{ flex: 1 }}>
            {project.title}
          </Typography>
          <Chip 
            icon={<StatusIcon />}
            label={statusLabels[project.status] || project.status}
            sx={{ 
              bgcolor: `${statusColors[project.status] || '#00e5ff'}22`,
              color: statusColors[project.status] || '#00e5ff',
              border: `1px solid ${statusColors[project.status] || '#00e5ff'}44`
            }}
          />
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Description */}
          <Paper sx={{ 
            p: 2, 
            backgroundColor: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(0, 229, 255, 0.08)',
            borderRadius: 2
          }}>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              {project.description || 'No description provided'}
            </Typography>
          </Paper>

          <Divider sx={{ borderColor: 'rgba(0, 229, 255, 0.08)' }} />

          {/* Details Grid */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Person sx={{ color: '#00e5ff', fontSize: 20 }} />
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  User ID
                </Typography>
                <Typography variant="body2" sx={{ color: '#e0f7fa' }}>
                  #{project.user_id}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarToday sx={{ color: '#69f0ae', fontSize: 20 }} />
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  Created At
                </Typography>
                <Typography variant="body2" sx={{ color: '#e0f7fa' }}>
                  {project.created_at ? new Date(project.created_at).toLocaleString() : 'N/A'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Info sx={{ color: '#00e5ff', fontSize: 20 }} />
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  Project ID
                </Typography>
                <Typography variant="body2" sx={{ color: '#e0f7fa' }}>
                  #{project.id}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircle sx={{ color: project.isActive ? '#69f0ae' : '#ff6b6b', fontSize: 20 }} />
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  Status
                </Typography>
                <Typography variant="body2" sx={{ color: project.isActive ? '#69f0ae' : '#ff6b6b' }}>
                  {project.isActive ? 'Active' : 'Inactive'}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(0, 229, 255, 0.1)' }}>
        <Button 
          onClick={onClose} 
          variant="contained"
          sx={{ 
            background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
            boxShadow: '0 0 20px #00e5ff44',
            '&:hover': {
              boxShadow: '0 0 40px #00e5ff66',
            }
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};