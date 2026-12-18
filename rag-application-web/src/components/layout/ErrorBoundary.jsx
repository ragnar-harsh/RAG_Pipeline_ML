// src/components/ErrorBoundary.jsx
import { Component } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { toast } from '../toast/ToastProvider';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log for debugging, and toast once
    console.error('[ErrorBoundary]', error, info);
    toast.error('Unexpected Error', error?.message || 'Something went wrong.');
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              maxWidth: 480,
              textAlign: 'center',
              background: 'rgba(20,20,30,0.65)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,60,90,0.35)',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" sx={{ color: '#ff5c8a', fontWeight: 700, mb: 1 }}>
              Something went wrong
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 3 }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </Typography>
            <Button
              variant="contained"
              onClick={this.handleReset}
              sx={{
                background: 'linear-gradient(45deg, #00ff88, #00e5ff)',
                color: '#000',
                fontWeight: 700,
                '&:hover': { background: 'linear-gradient(45deg, #00ff88, #00e5ff)' },
              }}
            >
              Try again
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;