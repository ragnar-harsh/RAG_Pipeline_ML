import { useState, useEffect } from 'react';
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
  Box,
  Typography,
  InputAdornment,
  Chip,
  Divider,
  IconButton,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import TitleRoundedIcon from '@mui/icons-material/TitleRounded';
import NotesRoundedIcon from '@mui/icons-material/NotesRounded';
import FlagRoundedIcon from '@mui/icons-material/FlagRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';

const statusOptions = [
  { value: 'active', label: 'Active', color: '#00e5ff' },
  { value: 'pending', label: 'Pending', color: '#ffd740' },
  { value: 'completed', label: 'Completed', color: '#69f0ae' },
  { value: 'cancelled', label: 'Cancelled', color: '#ff5252' },
];

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 3,
    color: '#e0f7fa',
    backgroundColor: 'rgba(0, 229, 255, 0.04)',
    transition: 'all 0.25s ease',
    '& fieldset': { borderColor: 'rgba(0, 229, 255, 0.25)' },
    '&:hover fieldset': { borderColor: 'rgba(0, 229, 255, 0.6)' },
    '&.Mui-focused fieldset': {
      borderColor: '#00e5ff',
      boxShadow: '0 0 12px rgba(0, 229, 255, 0.35)',
    },
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#00e5ff' },
  '& .MuiInputAdornment-root': { color: 'rgba(0, 229, 255, 0.7)' },
};

export const ProjectDialog = ({
  open,
  onClose,
  onCreate,
  onUpdate,
  project = null,
  userId = null,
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) return;
    if (isEditMode) onUpdate(project.id, formData);
    else onCreate(formData);
    onClose();
  };

  const currentStatus =
    statusOptions.find((s) => s.value === formData.status) || statusOptions[0];

  const accent = isEditMode ? '#69f0ae' : '#00e5ff';
  const accentGlow = isEditMode ? '#69f0ae44' : '#00e5ff44';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          width: { xs: '94%', sm: 700, md: 900 },
          maxWidth: '900px',
          backgroundColor: 'rgba(10, 20, 30, 0.96)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(0, 229, 255, 0.35)',
          borderRadius: 4,
          boxShadow: `0 0 60px ${accentGlow}, 0 24px 48px rgba(0,0,0,0.6)`,
          overflow: 'hidden',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          m: 0,
          p: 0,
          background: `linear-gradient(135deg, ${accent}22, transparent 60%)`,
          borderBottom: '1px solid rgba(0, 229, 255, 0.15)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            py: 2.5,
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
              <AutoAwesomeRoundedIcon sx={{ color: '#0a141e' }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#e0f7fa',
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  lineHeight: 1.2,
                }}
              >
                {isEditMode ? 'Edit Project' : 'Create New Project'}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'rgba(255,255,255,0.5)' }}
              >
                {isEditMode
                  ? 'Update the details below'
                  : 'Fill in the details to get started'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            sx={{
              color: 'rgba(255,255,255,0.6)',
              '&:hover': { color: '#00e5ff', backgroundColor: 'rgba(0,229,255,0.1)' },
            }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
          {/* Title + Status row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1.6fr 1fr' },
              gap: 2.5,
            }}
          >
            <TextField
              autoFocus
              fullWidth
              label="Project Title"
              name="title"
              variant="outlined"
              value={formData.title}
              onChange={handleChange}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <TitleRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={fieldSx}
            />

            <FormControl fullWidth sx={fieldSx}>
              <InputLabel>Status</InputLabel>
              <Select
                name="status"
                value={formData.status}
                onChange={handleChange}
                label="Status"
                startAdornment={
                  <InputAdornment position="start">
                    <FlagRoundedIcon fontSize="small" />
                  </InputAdornment>
                }
                MenuProps={{
                  PaperProps: {
                    sx: {
                      backgroundColor: 'rgba(10, 20, 30, 0.98)',
                      border: '1px solid rgba(0,229,255,0.3)',
                      '& .MuiMenuItem-root': { color: '#e0f7fa' },
                    },
                  },
                }}
              >
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: option.color,
                          boxShadow: `0 0 8px ${option.color}`,
                        }}
                      />
                      {option.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Description */}
          <TextField
            fullWidth
            label="Description"
            name="description"
            variant="outlined"
            multiline
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="What is this project about?"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mt: 1.5, alignSelf: 'flex-start' }}>
                  <NotesRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={fieldSx}
          />

          {/* Status preview */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: 2,
              borderRadius: 3,
              backgroundColor: 'rgba(0, 229, 255, 0.05)',
              border: '1px dashed rgba(0, 229, 255, 0.25)',
            }}
          >
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              Preview:
            </Typography>
            <Chip
              label={currentStatus.label}
              size="small"
              sx={{
                color: currentStatus.color,
                backgroundColor: `${currentStatus.color}1a`,
                border: `1px solid ${currentStatus.color}66`,
                fontWeight: 600,
                boxShadow: `0 0 12px ${currentStatus.color}33`,
              }}
            />
            {formData.title && (
              <Typography
                variant="body2"
                sx={{
                  color: '#e0f7fa',
                  fontWeight: 500,
                  ml: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {formData.title}
              </Typography>
            )}
          </Box>
        </Box>
      </DialogContent>

      <Divider sx={{ borderColor: 'rgba(0, 229, 255, 0.15)' }} />

      <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            color: 'rgba(255,255,255,0.65)',
            borderRadius: 30,
            px: 3,
            '&:hover': {
              color: '#fff',
              backgroundColor: 'rgba(255,255,255,0.08)',
            },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!formData.title.trim()}
          sx={{
            borderRadius: 30,
            px: 4,
            py: 1.2,
            fontWeight: 700,
            letterSpacing: 0.5,
            color: '#0a141e',
            background: isEditMode
              ? 'linear-gradient(45deg, #69f0ae, #00c853)'
              : 'linear-gradient(45deg, #00e5ff, #0091ea)',
            boxShadow: `0 0 20px ${accentGlow}`,
            transition: 'all 0.25s ease',
            '&:hover': {
              boxShadow: `0 0 40px ${accentGlow}, 0 0 80px ${accentGlow}`,
              transform: 'translateY(-1px)',
            },
            '&.Mui-disabled': {
              background: 'rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.35)',
              boxShadow: 'none',
            },
          }}
        >
          {isEditMode ? 'Update Project' : 'Create Project'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};