import React from 'react';
import { Box, Typography, Stack, Chip } from '@mui/material';
import { GlassContainer } from '../components/common/GlassContainer';
import { NeonButton } from '../components/common/NeonButton';
import { useNavigate } from 'react-router-dom';
import { Description, Dashboard as DashboardIcon, AccountCircle, CreateNewFolder } from '@mui/icons-material';

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at 10% 30%, #0a1f2e 0%, #03070f 90%)',
      p: 3
    }}>
      <GlassContainer maxWidth="md">
        <Box textAlign="center" py={4}>
          <Typography 
            variant="h1" 
            component="h1" 
            sx={{ 
              fontSize: { xs: '3rem', md: '5rem' },
              background: 'linear-gradient(135deg, #00e5ff 0%, #69f0ae 80%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 40px rgba(0,229,255,0.3)',
              mb: 2
            }}
          >
            RAG·Neon
          </Typography>
          <Typography variant="h5" sx={{ color: 'rgba(255,255,255,0.8)', mb: 4, fontWeight: 400 }}>
            Intelligent Retrieval · Glass & Neon
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="center">
            <NeonButton 
              variant="contained" 
              size="large" 
              startIcon={<AccountCircle />}
              onClick={() => navigate('/login')}
            >
              Login
            </NeonButton>
            <NeonButton 
              variant="outlined" 
              size="large" 
              startIcon={<CreateNewFolder />}
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </NeonButton>
          </Stack>
          <Box mt={6}>
            <Chip 
              icon={<Description />} 
              label="RAG ready" 
              sx={{ bgcolor: 'rgba(0,229,255,0.15)', color: '#b2ebf2', mr: 1 }} 
            />
            <Chip 
              icon={<DashboardIcon />} 
              label="Projects" 
              sx={{ bgcolor: 'rgba(105,240,174,0.15)', color: '#b9f6ca' }} 
            />
          </Box>
        </Box>
      </GlassContainer>
    </Box>
  );
};