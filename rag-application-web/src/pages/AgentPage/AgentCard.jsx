import React from 'react';
import { Box, Paper, Typography, IconButton, Tooltip, Chip } from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  SmartToy as AgentIcon,
  ArrowForward as ArrowIcon,
  CheckCircleRounded as SelectedIcon,
} from '@mui/icons-material';

const AgentCard = ({ agent, isSelected, onSelect, onEdit, onDelete }) => {
  const accent = isSelected ? '#00e5ff' : 'rgba(255,255,255,0.25)';
  const accentGlow = isSelected
    ? '0 0 32px rgba(0,229,255,0.45), inset 0 0 32px rgba(0,229,255,0.08)'
    : '0 6px 24px rgba(0,0,0,0.4)';

  return (
    <Paper
      elevation={0}
      onClick={() => onSelect(agent)}
      sx={{
        p: 0,
        width: { xs: '100%', sm: 520 },
        minWidth: { xs: '100%', sm: 520 },
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 4,
        background: isSelected
          ? 'linear-gradient(135deg, rgba(0,229,255,0.20), rgba(255,0,229,0.14))'
          : 'rgba(20,20,30,0.65)',
        backdropFilter: 'blur(18px)',
        border: '1px solid',
        borderColor: isSelected ? 'rgba(0,229,255,0.75)' : 'rgba(255,255,255,0.08)',
        boxShadow: accentGlow,
        transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: 'linear-gradient(180deg, #00e5ff, #ff00e5)',
          opacity: isSelected ? 1 : 0,
          transition: 'opacity 0.28s ease',
        },
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: 'rgba(0,229,255,0.65)',
          boxShadow: '0 0 36px rgba(0,229,255,0.45), 0 12px 32px rgba(0,0,0,0.45)',
          '&::before': { opacity: 1 },
          '& .agent-actions': { opacity: 1, transform: 'translateX(0)' },
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2.5 }}>
        {/* Avatar with status dot */}
        <Box sx={{ position: 'relative', flexShrink: 0 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2.5,
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, #00e5ff, #ff00e5)',
              boxShadow: '0 0 20px rgba(0,229,255,0.45)',
              color: '#0a141e',
            }}
          >
            <AgentIcon fontSize="medium" />
          </Box>
          <Box
            sx={{
              position: 'absolute',
              bottom: -2,
              right: -2,
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: isSelected ? '#69f0ae' : '#00e5ff',
              border: '2px solid #14141e',
              boxShadow: `0 0 8px ${isSelected ? '#69f0ae' : '#00e5ff'}`,
            }}
          />
        </Box>

        {/* Name + description */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            noWrap
            sx={{ fontWeight: 700, color: '#e0f7fa', letterSpacing: 0.3, lineHeight: 1.3 }}
          >
            {agent.name || 'Untitled Agent'}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'rgba(255,255,255,0.55)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.45,
              mt: 0.25,
            }}
          >
            {agent.description || 'No description'}
          </Typography>
        </Box>

        {/* Selected indicator / arrow */}
        {isSelected ? (
          <SelectedIcon sx={{ color: '#69f0ae', fontSize: 22, flexShrink: 0 }} />
        ) : (
          <ArrowIcon
            fontSize="small"
            sx={{
              color: accent,
              flexShrink: 0,
              transition: 'transform 0.25s ease, color 0.25s ease',
              '.MuiPaper-root:hover &': { color: '#00e5ff', transform: 'translateX(3px)' },
            }}
          />
        )}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.5,
          borderTop: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(0,0,0,0.18)',
        }}
      >
        <Chip
          label={`ID: ${agent.id ?? agent._id}`}
          size="small"
          sx={{
            height: 22,
            fontSize: '0.68rem',
            fontWeight: 600,
            letterSpacing: 0.4,
            background: 'rgba(0,229,255,0.12)',
            color: '#00e5ff',
            border: '1px solid rgba(0,229,255,0.3)',
          }}
        />

        {/* Actions: always visible on touch, slide-in on hover for pointer */}
        <Box
          className="agent-actions"
          onClick={(e) => e.stopPropagation()}
          sx={{
            display: 'flex',
            gap: 0.5,
            opacity: { xs: 1, md: 0 },
            transform: { xs: 'none', md: 'translateX(8px)' },
            transition: 'opacity 0.25s ease, transform 0.25s ease',
          }}
        >
          <Tooltip title="Edit">
            <IconButton
              size="small"
              onClick={() => onEdit(agent)}
              sx={{
                color: '#00e5ff',
                '&:hover': { backgroundColor: 'rgba(0,229,255,0.15)' },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              size="small"
              onClick={() => onDelete(agent)}
              sx={{
                color: '#ff5c8a',
                '&:hover': { backgroundColor: 'rgba(255,92,138,0.15)' },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Paper>
  );
};

export default AgentCard;