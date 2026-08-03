import React from 'react';
import { Card, CardContent, Box, Typography } from '@mui/material';
import { Folder } from '@mui/icons-material';

export const ProjectCard = ({ project }) => {
  return (
    <Card sx={{ 
      p: 2, 
      height: '100%', 
      backgroundColor: 'rgba(18, 30, 51, 0.4)', 
      border: '1px solid rgba(0, 229, 255, 0.2)',
      transition: 'all 0.2s',
      '&:hover': { 
        transform: 'scale(1.02)', 
        borderColor: '#69f0ae', 
        boxShadow: '0 0 40px rgba(0,229,255,0.2)' 
      }
    }}>
      <CardContent>
        <Box display="flex" alignItems="center" gap={1}>
          <Folder sx={{ color: '#00e5ff' }} />
          <Typography variant="h6" sx={{ color: '#e0f7fa' }}>{project.name}</Typography>
        </Box>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 1 }}>
          {project.description}
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', mt: 2 }}>
          Updated {project.updated}
        </Typography>
      </CardContent>
    </Card>
  );
};