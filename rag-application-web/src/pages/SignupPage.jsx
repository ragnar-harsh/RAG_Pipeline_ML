import React, { useState } from 'react';
import { Box, Typography, TextField, InputAdornment, Link } from '@mui/material';
import { AccountCircle, Email, Lock } from '@mui/icons-material';
import { GlassContainer } from '../components/common/GlassContainer';
import { NeonButton } from '../components/common/NeonButton';
// import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const SignupPage = () => {
  const navigate = useNavigate();
  // const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && email && password) {
      // signup(name, email, password);
      navigate('/dashboard');
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at 70% 30%, #0a1f2e 0%, #03070f 90%)',
      p: 3
    }}>
      <GlassContainer maxWidth="xs" sx={{ p: 4 }}>
        <Typography variant="h4" align="center" sx={{ color: '#69f0ae', mb: 3 }}>
          Sign Up
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField 
            fullWidth 
            label="Full Name" 
            variant="outlined" 
            margin="normal"
            value={name} 
            onChange={(e) => setName(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AccountCircle sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              )
            }}
          />
          <TextField 
            fullWidth 
            label="Email" 
            variant="outlined" 
            margin="normal"
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email sx={{ color: '#00e5ff' }} />
                </InputAdornment>
              )
            }}
          />
          <TextField 
            fullWidth 
            label="Password" 
            type="password" 
            variant="outlined" 
            margin="normal"
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock sx={{ color: '#00e5ff' }} />
                </InputAdornment>
              )
            }}
          />
          <NeonButton 
            type="submit" 
            fullWidth 
            variant="contained" 
            size="large" 
            sx={{ 
              mt: 3,
              background: 'linear-gradient(45deg, #69f0ae, #00c853)',
              boxShadow: '0 0 30px #69f0ae',
              '&:hover': {
                boxShadow: '0 0 50px #69f0ae',
              }
            }}
          >
            Create Account
          </NeonButton>
        </form>
        <Typography align="center" sx={{ mt: 2, color: 'rgba(255,255,255,0.6)' }}>
          Already have an account? <Link to="/login" style={{ color: '#00e5ff' }}>Login</Link>
        </Typography>
      </GlassContainer>
    </Box>
  );
};