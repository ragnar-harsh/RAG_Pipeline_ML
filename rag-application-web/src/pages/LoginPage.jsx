import React, { useState } from 'react';
import { Box, Typography, TextField, InputAdornment, Link } from '@mui/material';
import { Email, Lock } from '@mui/icons-material';
import { GlassContainer } from '../components/common/GlassContainer';
import { NeonButton } from '../components/common/NeonButton';
// import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
// import HealthCheckComponent from '../components/HealthCheckComponent';

export const LoginPage = () => {
  const navigate = useNavigate();
  // const { login } = useAuth();
  const [email, setEmail] = useState('admin@rag.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // const success = login(email, password);
    const success = true;
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid credentials. Use admin@rag.com / password123');
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at 30% 40%, #0a1f2e 0%, #03070f 90%)',
      p: 3
    }}>
      <GlassContainer maxWidth="xs" sx={{ p: 4 }}>
        <Typography variant="h4" align="center" sx={{ color: '#00e5ff', mb: 3 }}>
          Login
        </Typography>
        <form onSubmit={handleSubmit}>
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
                  <Lock sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              )
            }}
          />
          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
          <NeonButton 
            type="submit" 
            fullWidth 
            variant="contained" 
            size="large" 
            sx={{ mt: 3 }}
          >
            Login
          </NeonButton>
        </form>
        <Typography align="center" sx={{ mt: 2, color: 'rgba(255,255,255,0.6)' }}>
          New? <Link to="/signup" style={{ color: '#69f0ae' }}>Sign Up</Link>
        </Typography>
      </GlassContainer>


      {/* <HealthCheckComponent /> */}
    </Box>
  );
};