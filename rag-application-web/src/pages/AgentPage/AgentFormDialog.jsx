import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  CircularProgress,
  Typography,
  InputAdornment,
  IconButton,
  Divider,
  Chip,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';
import NotesRoundedIcon from '@mui/icons-material/NotesRounded';
import TerminalRoundedIcon from '@mui/icons-material/TerminalRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';

const emptyForm = { name: '', description: '', instructions: '' };

const neonInputSx = {
  '& .MuiOutlinedInput-root': {
    background: 'rgba(0, 229, 255, 0.04)',
    borderRadius: 3,
    color: '#e0f7fa',
    transition: 'all 0.25s ease',
    '& fieldset': { borderColor: 'rgba(0, 229, 255, 0.25)' },
    '&:hover fieldset': { borderColor: 'rgba(0, 229, 255, 0.55)' },
    '&.Mui-focused fieldset': {
      borderColor: '#00e5ff',
      boxShadow: '0 0 16px rgba(0, 229, 255, 0.35)',
    },
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#00e5ff' },
  '& .MuiInputAdornment-root': { color: 'rgba(0, 229, 255, 0.7)' },
  '& .MuiFormHelperText-root': { color: '#ff5252' },
};

const AgentFormDialog = ({
  open,
  mode = 'create',
  initialData,
  saving,
  onClose,
  onSubmit,
}) => {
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

  const isEdit = mode === 'edit';
  const accent = isEdit ? '#69f0ae' : '#00e5ff';
  const accentGlow = isEdit ? 'rgba(105,240,174,0.35)' : 'rgba(0,229,255,0.35)';

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          width: { xs: '94%', sm: 700, md: 900 },
          maxWidth: '900px',
          background: 'rgba(15, 15, 22, 0.97)',
          backdropFilter: 'blur(24px)',
          border: `1px solid ${accent}55`,
          boxShadow: `0 0 60px ${accentGlow}, 0 24px 48px rgba(0,0,0,0.6)`,
          borderRadius: 4,
          overflow: 'hidden',
        },
      }}
    >
      {/* Header */}
      <DialogTitle sx={{ m: 0, p: 0, background: `linear-gradient(135deg, ${accent}22, transparent 60%)` }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            py: 2.5,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${accent}, transparent)`,
                boxShadow: `0 0 20px ${accentGlow}`,
              }}
            >
              <SmartToyRoundedIcon sx={{ color: '#0f0f16' }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{ color: '#e0f7fa', fontWeight: 700, letterSpacing: 0.5, lineHeight: 1.2 }}
              >
                {isEdit ? 'Edit Agent' : 'Create New Agent'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                {isEdit ? 'Update the agent configuration' : 'Configure a new AI agent'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            disabled={saving}
            sx={{
              color: 'rgba(255,255,255,0.6)',
              '&:hover': { color: accent, backgroundColor: `${accent}1a` },
            }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
          {/* Name + Description row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1.4fr' },
              gap: 2.5,
            }}
          >
            <TextField
              autoFocus
              label="Agent Name"
              fullWidth
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={!!errors.name}
              helperText={errors.name}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <BadgeRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={neonInputSx}
            />
            <TextField
              label="Description"
              fullWidth
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <NotesRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={neonInputSx}
            />
          </Box>

          {/* Instructions */}
          <TextField
            label="Instructions (System Prompt)"
            fullWidth
            multiline
            minRows={6}
            placeholder="You are a helpful assistant that..."
            value={form.instructions}
            onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mt: 1.5, alignSelf: 'flex-start' }}>
                  <TerminalRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{
              ...neonInputSx,
              '& .MuiOutlinedInput-root': {
                ...neonInputSx['& .MuiOutlinedInput-root'],
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.875rem',
                lineHeight: 1.6,
              },
            }}
          />

          {/* Live preview bar */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: 2,
              borderRadius: 3,
              backgroundColor: 'rgba(0, 229, 255, 0.05)',
              border: '1px dashed rgba(0, 229, 255, 0.25)',
              flexWrap: 'wrap',
            }}
          >
            <AutoAwesomeRoundedIcon sx={{ color: accent, fontSize: 18 }} />
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              Preview:
            </Typography>
            <Chip
              label={form.name.trim() || 'Unnamed Agent'}
              size="small"
              sx={{
                color: accent,
                backgroundColor: `${accent}1a`,
                border: `1px solid ${accent}66`,
                fontWeight: 600,
                boxShadow: `0 0 12px ${accentGlow}`,
              }}
            />
            {form.description.trim() && (
              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(224,247,250,0.8)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: { xs: '100%', sm: 420 },
                }}
              >
                {form.description}
              </Typography>
            )}
            <Box sx={{ ml: 'auto', display: 'flex', gap: 2 }}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                {form.instructions.length} chars
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={saving}
          sx={{
            color: 'rgba(255,255,255,0.65)',
            borderRadius: 30,
            px: 3,
            '&:hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.08)' },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={saving}
          variant="contained"
          sx={{
            borderRadius: 30,
            px: 4,
            py: 1.2,
            fontWeight: 700,
            letterSpacing: 0.5,
            color: '#0f0f16',
            background: isEdit
              ? 'linear-gradient(45deg, #69f0ae, #00c853)'
              : 'linear-gradient(45deg, #00e5ff, #0088ff)',
            boxShadow: `0 0 20px ${accentGlow}`,
            transition: 'all 0.25s ease',
            '&:hover': {
              boxShadow: `0 0 40px ${accentGlow}`,
              transform: 'translateY(-1px)',
            },
            '&.Mui-disabled': {
              background: 'rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.35)',
              boxShadow: 'none',
            },
          }}
        >
          {saving ? (
            <CircularProgress size={20} sx={{ color: '#0f0f16' }} />
          ) : isEdit ? (
            'Save Changes'
          ) : (
            'Create Agent'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AgentFormDialog;