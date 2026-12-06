import React from 'react';
import { Paper, Box, Typography, Avatar, Button, Chip } from '@mui/material';
import { Dashboard as DashboardIcon, Logout } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import HomeIcon from '@mui/icons-material/Home';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Paper sx={{ 
      p: 2, 
      mb: 4, 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      backdropFilter: 'blur(16px)',
      backgroundColor: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(0,229,255,0.2)',
      flexWrap: 'wrap',
      gap: 2
    }}>
      <Box display="flex" alignItems="center" gap={2}>

        <Typography 
          variant="h5" 
          sx={{ color: '#00e5ff', cursor:'pointer' }} 
          onClick={() => {
            navigate('/');
          }}
        >
          <HomeIcon />
          RAG·Neon
        </Typography>
        <Chip 
          label="Dashboard" 
          icon={<DashboardIcon />} 
          sx={{ bgcolor: 'rgba(0,229,255,0.15)', color: '#b2ebf2' }} 
        />
      </Box>
      <Box display="flex" alignItems="center" gap={2}>
        <Avatar sx={{ bgcolor: '#00e5ff', color: '#0a1f2e' }}>
          {user?.avatar || 'U'}
        </Avatar>
        <Typography sx={{ color: '#e0f7fa' }}>{user?.name}</Typography>
        <Button 
          variant="outlined" 
          startIcon={<Logout />} 
          onClick={handleLogout}
          sx={{ 
            borderColor: '#69f0ae', 
            color: '#69f0ae',
            '&:hover': {
              borderColor: '#00e5ff',
              boxShadow: '0 0 20px #69f0ae',
            }
          }}
        >
          Logout
        </Button>
      </Box>
    </Paper>
  );
};