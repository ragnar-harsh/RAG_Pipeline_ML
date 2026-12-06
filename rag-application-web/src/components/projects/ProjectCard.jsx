// import React from 'react';
// import { Card, CardContent, Box, Typography } from '@mui/material';
// import { Folder } from '@mui/icons-material';

// export const ProjectCard = ({ project }) => {
//   return (
//     <Card sx={{ 
//       p: 2, 
//       height: '100%', 
//       backgroundColor: 'rgba(18, 30, 51, 0.4)', 
//       border: '1px solid rgba(0, 229, 255, 0.2)',
//       transition: 'all 0.2s',
//       '&:hover': { 
//         transform: 'scale(1.02)', 
//         borderColor: '#69f0ae', 
//         boxShadow: '0 0 40px rgba(0,229,255,0.2)' 
//       }
//     }}>
//       <CardContent>
//         <Box display="flex" alignItems="center" gap={1}>
//           <Folder sx={{ color: '#00e5ff' }} />
//           <Typography variant="h6" sx={{ color: '#e0f7fa' }}>{project.name}</Typography>
//         </Box>
//         <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 1 }}>
//           {project.description}
//         </Typography>
//         <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', mt: 2 }}>
//           Updated {project.updated}
//         </Typography>
//       </CardContent>
//     </Card>
//   );
// };




import { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import {
  MoreVert,
  Edit,
  Delete,
  Visibility,
  Folder,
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

export const ProjectCard = ({ project, onSelect, onEdit, onDelete, onView }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const open = Boolean(anchorEl);

  const handleCardClick = () => {
    onSelect?.(project);
  };

  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    handleClose();
    onEdit?.(project);
  };

  const handleDelete = () => {
    handleClose();
    setDeleteDialogOpen(true);
  };

  const handleView = () => {
    handleClose();
    onView?.(project);
  };

  const handleConfirmDelete = () => {
    onDelete?.(project.id);
    setDeleteDialogOpen(false);
  };

  return (
    <>
      <Card
        onClick={handleCardClick}
        sx={{
          p: 2,
          // m: 3,
          height: '100%',
          minWidth: '520px',
          cursor: 'pointer',
          backgroundColor: 'rgba(18, 30, 51, 0.4)',
          border: '1px solid rgba(0, 229, 255, 0.2)',
          transition: 'all 0.2s',
          '&:hover': {
            transform: 'scale(1.02)',
            borderColor: '#69f0ae',
            boxShadow: '0 0 40px rgba(0,229,255,0.2)',
          },
        }}
      >
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1}>
              <Folder sx={{ color: '#00e5ff' }} />
              <Typography variant="h6" sx={{ color: '#e0f7fa', flex: 1 }}>
                {project.title}
              </Typography>
            </Box>
            <IconButton
              onClick={handleClick}
              sx={{ color: 'rgba(255,255,255,0.5)', position: 'fixed', top: 12, right: 8 }}
            >
              <MoreVert />
            </IconButton>
          </Box>

          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 1, mb: 2 }}>
            {project.description || 'No description provided'}
          </Typography>

          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Chip
              label={statusLabels[project.status] || project.status}
              size="small"
              sx={{
                bgcolor: `${statusColors[project.status] || '#00e5ff'}22`,
                color: statusColors[project.status] || '#00e5ff',
                border: `1px solid ${statusColors[project.status] || '#00e5ff'}44`,
              }}
            />
          </Box>

          {project.created_at && (
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', display: 'block', mt: 2, fontSize: '14px' }}>
              Created: {new Date(project.created_at).toLocaleDateString()}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Menu */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(18, 30, 51, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0, 229, 255, 0.2)',
          },
        }}
      >
        <MenuItem onClick={handleView} sx={{ color: '#00e5ff' }}>
          <Visibility sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={handleEdit} sx={{ color: '#69f0ae' }}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: '#ff6b6b' }}>
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(10, 20, 30, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid #ff6b6b',
            borderRadius: 4,
          },
        }}
      >
        <DialogTitle sx={{ color: '#ff6b6b' }}>Delete Project</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'rgba(255,255,255,0.8)' }}>
            Are you sure you want to delete the project "{project.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ color: 'rgba(255,255,255,0.6)' }}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            sx={{
              background: 'linear-gradient(45deg, #ff6b6b, #ee5a24)',
              boxShadow: '0 0 20px #ff6b6b44',
              '&:hover': {
                boxShadow: '0 0 40px #ff6b6b66',
              },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};