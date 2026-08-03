import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button } from '@mui/material';

export const ProjectDialog = ({ open, onClose, onCreate }) => {
  const [projectName, setProjectName] = useState('');

  const handleCreate = () => {
    if (projectName.trim()) {
      onCreate(projectName);
      setProjectName('');
      onClose();
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      PaperProps={{ 
        sx: { 
          backgroundColor: 'rgba(10, 20, 30, 0.9)', 
          backdropFilter: 'blur(20px)', 
          border: '1px solid #00e5ff' 
        } 
      }}
    >
      <DialogTitle sx={{ color: '#00e5ff' }}>Create New Project</DialogTitle>
      <DialogContent>
        <TextField 
          autoFocus 
          fullWidth 
          label="Project Name" 
          variant="outlined" 
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          sx={{ 
            mt: 2, 
            '& .MuiOutlinedInput-root': { 
              borderRadius: 40 
            } 
          }}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleCreate();
            }
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ color: 'rgba(255,255,255,0.6)' }}>
          Cancel
        </Button>
        <Button 
          onClick={handleCreate} 
          variant="contained" 
          sx={{ 
            background: 'linear-gradient(45deg, #69f0ae, #00c853)',
            boxShadow: '0 0 20px #69f0ae',
          }}
        >
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
};