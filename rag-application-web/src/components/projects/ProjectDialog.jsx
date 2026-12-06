import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField, 
  Button, 
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box
} from '@mui/material';

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const ProjectDialog = ({ 
  open, 
  onClose, 
  onCreate, 
  onUpdate,
  project = null,
  userId = null 
}) => {
  const isEditMode = !!project;
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'active',
    user_id: userId || 0,
  });

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        status: project.status || 'active',
        user_id: project.user_id || userId || 0,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        status: 'active',
        user_id: userId || 0,
      });
    }
  }, [project, userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      return;
    }

    if (isEditMode) {
      onUpdate(project.id, formData);
    } else {
      onCreate(formData);
    }
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      PaperProps={{ 
        sx: { 
          backgroundColor: 'rgba(10, 20, 30, 0.95)', 
          backdropFilter: 'blur(20px)', 
          border: '1px solid #00e5ff',
          borderRadius: 4,
          minWidth: { xs: '90%', sm: 560 }
        } 
      }}
    >
      <DialogTitle sx={{ color: '#00e5ff' }}>
        {isEditMode ? 'Edit Project' : 'Create New Project'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField 
            autoFocus 
            fullWidth 
            label="Project Title" 
            name="title"
            variant="outlined" 
            value={formData.title}
            onChange={handleChange}
            sx={{ 
              '& .MuiOutlinedInput-root': { 
                borderRadius: 30 
              } 
            }}
            required
          />
          
          <TextField 
            fullWidth 
            label="Description" 
            name="description"
            variant="outlined" 
            multiline
            rows={3}
            value={formData.description}
            onChange={handleChange}
            sx={{ 
              '& .MuiOutlinedInput-root': { 
                borderRadius: 3
              } 
            }}
          />
          
          <FormControl fullWidth>
            <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Status</InputLabel>
            <Select
              name="status"
              value={formData.status}
              onChange={handleChange}
              label="Status"
              sx={{
                borderRadius: 40,
                color: '#e0f7fa',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(0, 229, 255, 0.3)',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#00e5ff',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#69f0ae',
                }
              }}
            >
              {statusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} sx={{ color: 'rgba(255,255,255,0.6)' }}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          sx={{ 
            background: isEditMode 
              ? 'linear-gradient(45deg, #69f0ae, #00c853)'
              : 'linear-gradient(45deg, #00e5ff, #0091ea)',
            boxShadow: isEditMode 
              ? '0 0 20px #69f0ae44'
              : '0 0 20px #00e5ff44',
            '&:hover': {
              boxShadow: isEditMode 
                ? '0 0 40px #69f0ae66'
                : '0 0 40px #00e5ff66',
            }
          }}
        >
          {isEditMode ? 'Update Project' : 'Create Project'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
