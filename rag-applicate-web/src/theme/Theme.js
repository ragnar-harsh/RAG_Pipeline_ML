import { createTheme } from '@mui/material/styles';

export const neonTheme = (mode) => createTheme({
  palette: {
    mode: mode,
    primary: {
      main: mode === 'dark' ? '#00e5ff' : '#0091ea',
      light: '#66fcf1',
      dark: '#006b8f',
    },
    secondary: {
      main: mode === 'dark' ? '#69f0ae' : '#00c853',
      light: '#b9f6ca',
      dark: '#009624',
    },
    background: {
      default: mode === 'dark' ? '#0a0f1a' : '#f0f4fc',
      paper: mode === 'dark' ? 'rgba(18, 30, 51, 0.6)' : 'rgba(255, 255, 255, 0.5)',
    },
    text: {
      primary: mode === 'dark' ? '#e0f7fa' : '#0b1a2e',
      secondary: mode === 'dark' ? '#b2ebf2' : '#1e3a5f',
    },
  },
  typography: {
    fontFamily: '"Inter", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontWeight: 600, letterSpacing: '-0.01em' },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(255,255,255,0.15)',
          border: '1px solid rgba(0, 229, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
          transition: 'all 0.2s ease',
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          backgroundColor: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 40,
          boxShadow: '0 0 12px rgba(0, 229, 255, 0.3)',
          '&:hover': {
            boxShadow: '0 0 24px rgba(0, 229, 255, 0.6)',
          }
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 40,
            backdropFilter: 'blur(4px)',
            backgroundColor: 'rgba(255,255,255,0.05)',
            '& fieldset': {
              borderColor: 'rgba(0, 229, 255, 0.3)',
            },
            '&:hover fieldset': {
              borderColor: '#00e5ff',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#69f0ae',
              boxShadow: '0 0 12px #69f0ae',
            }
          }
        }
      }
    }
  }
});