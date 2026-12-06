import React from 'react';
import { Box, Paper, Typography, IconButton, Tooltip, Chip } from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  SmartToy as AgentIcon,
  ArrowForward as ArrowIcon,
} from '@mui/icons-material';

const AgentCard = ({ agent, isSelected, onSelect, onEdit, onDelete }) => {
  return (
    <Paper
      elevation={0}
      onClick={() => onSelect(agent)}
      sx={{
        p: 2,
        minWidth: '450px',
        cursor: 'pointer',
        position: 'relative',
        borderRadius: 3,
        background: isSelected
          ? 'linear-gradient(135deg, rgba(0,229,255,0.18), rgba(255,0,229,0.12))'
          : 'rgba(20,20,30,0.6)',
        backdropFilter: 'blur(16px)',
        border: '1px solid',
        borderColor: isSelected ? 'rgba(0,229,255,0.7)' : 'rgba(255,255,255,0.08)',
        boxShadow: isSelected
          ? '0 0 24px rgba(0,229,255,0.35), inset 0 0 24px rgba(0,229,255,0.06)'
          : '0 4px 18px rgba(0,0,0,0.35)',
        transition: 'all 0.25s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: 'rgba(0,229,255,0.6)',
          boxShadow: '0 0 28px rgba(0,229,255,0.4)',
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
            boxShadow: '0 0 16px rgba(0,229,255,0.5)',
            color: '#000',
          }}
        >
          <AgentIcon fontSize="small" />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, color: '#e0f7fa' }}>
            {agent.name || 'Untitled Agent'}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.55)', display: 'block' }}>
            {agent.description || 'No description'}
          </Typography>
        </Box>
        <ArrowIcon
          fontSize="small"
          sx={{ color: isSelected ? '#00e5ff' : 'rgba(255,255,255,0.25)' }}
        />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Chip
          label={`ID: ${agent.id ?? agent._id}`}
          size="small"
          sx={{
            height: 20,
            fontSize: '0.65rem',
            background: 'rgba(0,229,255,0.12)',
            color: '#00e5ff',
            border: '1px solid rgba(0,229,255,0.3)',
          }}
        />
        <Box onClick={(e) => e.stopPropagation()}>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => onEdit(agent)} sx={{ color: '#00e5ff' }}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" onClick={() => onDelete(agent)} sx={{ color: '#ff5c8a' }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Paper>
  );
};

export default AgentCard;