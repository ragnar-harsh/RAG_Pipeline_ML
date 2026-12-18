// src/pages/ProjectsPage.jsx
import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const ProjectsPage = () => {
  throw new Error();
  <Box>
    <Typography
      variant="h4"
      sx={{
        fontWeight: 700,
        mb: 3,
        background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}
    >
      Projects Page
    </Typography>
    <Paper
      sx={{
        p: 3,
        background: 'rgba(20,20,30,0.7)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(0,229,255,0.2)',
        borderRadius: 2,
      }}
    >
      <Typography variant="body1" color="text.secondary">
        Projects list goes here.
      </Typography>
    </Paper>
  </Box>
};

export default ProjectsPage;