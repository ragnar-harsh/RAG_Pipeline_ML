import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box, CircularProgress,
} from '@mui/material';

const emptyForm = { name: '', description: '', instructions: '' };

const neonInputSx = {
  '& .MuiOutlinedInput-root': {
    background: 'rgba(255,255,255,0.04)',
    borderRadius: 2,
    '& fieldset': { borderColor: 'rgba(0,229,255,0.3)' },
    '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.55)' },
    '&.Mui-focused fieldset': {
      borderColor: '#00e5ff',
      boxShadow: '0 0 16px rgba(0,229,255,0.35)',
    },
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#00e5ff' },
};

const AgentFormDialog = ({ open, mode = 'create', initialData, saving, onClose, onSubmit }) => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(
        mode === 'edit' && initialData
          ? {
              name: initialData.name || '',
              description: initialData.description || '',
              instructions: initialData.instructions || '',
            }
          : emptyForm
      );
      setErrors({});
    }
  }, [open, mode, initialData]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      instructions: form.instructions.trim(),
    });
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          background: 'rgba(15,15,22,0.96)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(0,229,255,0.3)',
          boxShadow: '0 0 40px rgba(0,229,255,0.25)',
          borderRadius: 3,
        },
      }}
    >
      <DialogTitle sx={{ color: '#e0f7fa', fontWeight: 700 }}>
        {mode === 'edit' ? 'Edit Agent' : 'Create New Agent'}
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label="Agent Name"
            fullWidth
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            error={!!errors.name}
            helperText={errors.name}
            sx={neonInputSx}
          />
          <TextField
            label="Description"
            fullWidth
            multiline
            minRows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            sx={neonInputSx}
          />
          <TextField
            label="Instructions (System Prompt)"
            fullWidth
            multiline
            minRows={4}
            placeholder="You are a helpful assistant that..."
            value={form.instructions}
            onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))}
            sx={neonInputSx}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={{ color: 'rgba(255,255,255,0.6)' }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={saving}
          variant="contained"
          sx={{
            background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
            color: '#000',
            fontWeight: 700,
            boxShadow: '0 0 20px rgba(0,229,255,0.5)',
            '&:hover': { boxShadow: '0 0 30px rgba(0,229,255,0.8)' },
          }}
        >
          {saving ? <CircularProgress size={20} sx={{ color: '#000' }} /> : mode === 'edit' ? 'Save Changes' : 'Create Agent'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AgentFormDialog;