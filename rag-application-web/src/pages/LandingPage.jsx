import React, { useState, useEffect } from 'react';
import { Box, AppBar, Toolbar, Typography, Button, IconButton, useMediaQuery, useTheme, Drawer, List, ListItem, ListItemText } from '@mui/material';
import { Menu, Close, GitHub, LinkedIn, Twitter, Refresh } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { HeroSection } from '../components/landing/HeroSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { TestimonialsSection } from '../components/landing/TestimonialsSection';
import { CTASection } from '../components/landing/CTASection';
import { Footer } from '../components/common/Footer';
// import { toast } from 'sonner';
import { toast } from '../components/toast/ToastProvider';
import { NeonButton } from '../components/common/NeonButton';
import HealthCheckService from '../services/HealthCheckService';

export const LandingPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Testimonials', href: '#testimonials' },
  ];



  const testApiConnection = async () => {
    try {
      setLoading(true);
      // Test health endpoint
      // const response = await axios.get('http://localhost:8000/api/health');
      await HealthCheckService.HealthCheck().then((response) => {
        if(response?.data){
          toast.success(response?.data?.message || "Success", response?.data?.timestamp || "");
        }
      });
    } catch (err) {
      // setError('Failed to connect to FastAPI backend');
      toast.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestClick = async () => {
    try {
      const response = await HealthCheckService.Test();
    //   const response = await axios.get('http://localhost:8000/api/test');
      toast.success(`API Response: ${response.data.data}`);
    } catch (err) {
      toast.error('Error connecting to API');
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      background: 'radial-gradient(circle at 10% 30%, #0a1f2e 0%, #03070f 90%)',
    }}>
      {/* Header / Navbar */}
      <AppBar 
        position="fixed" 
        sx={{ 
          backgroundColor: scrolled ? 'rgba(10, 15, 26, 0.92)' : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.3)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(0, 229, 255, 0.1)' : 'none',
          transition: 'all 0.3s ease'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography 
            variant="h6" 
            sx={{ 
              background: 'linear-gradient(135deg, #00e5ff, #69f0ae)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700,
              cursor: 'pointer'
            }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Neon·AI
          </Typography>
          
          {isMobile ? (
            <IconButton onClick={() => setDrawerOpen(true)} sx={{ color: '#00e5ff' }}>
              <Menu />
            </IconButton>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {navItems.map((item) => (
                <Typography 
                  key={item.label}
                  variant="body2" 
                  sx={{ 
                    color: 'rgba(255,255,255,0.7)',
                    cursor: 'pointer',
                    transition: 'color 0.2s',
                    '&:hover': { color: '#00e5ff' }
                  }}
                  onClick={() => {
                    const element = document.querySelector(item.href);
                    if (element) element.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {item.label}
                </Typography>
              ))}
              <Button 
                variant="outlined" 
                onClick={() => navigate('/login')}
                sx={{ 
                  borderColor: '#00e5ff', 
                  color: '#00e5ff',
                  '&:hover': {
                    borderColor: '#69f0ae',
                    boxShadow: '0 0 20px #00e5ff44'
                  }
                }}
              >
                Login
              </Button>
              <Button 
                variant="contained" 
                // onClick={() => toast.warning('My first toast')}
                onClick={() => navigate('/signup')}
                sx={{ 
                  background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                  boxShadow: '0 0 20px #00e5ff44',
                  '&:hover': {
                    boxShadow: '0 0 40px #00e5ff66'
                  }
                }}
              >
                Get Started
              </Button>
              <Button 
                variant="contained" 
                // onClick={() => toast.warning('My first toast')}
                onClick={() => navigate('/buttons')}
                sx={{ 
                  background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                  boxShadow: '0 0 20px #00e5ff44',
                  '&:hover': {
                    boxShadow: '0 0 40px #00e5ff66'
                  }
                }}
              >
                Check Buttons
              </Button>
              {/* <Button 
                variant="contained" 
                // onClick={() => toast.warning('My first toast')}
                onClick={() => testApiConnection()}
                sx={{ 
                  background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                  boxShadow: '0 0 20px #00e5ff44',
                  '&:hover': {
                    boxShadow: '0 0 40px #00e5ff66'
                  }
                }}
              >
                Check Buttons
              </Button> */}
              <NeonButton 
                variant="contained" 
                intent="Check API"
                onClick={() => testApiConnection()}
                startIcon={<Refresh />}
              >
                API Check
              </NeonButton>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer 
        anchor="right" 
        open={drawerOpen} 
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(10, 15, 26, 0.98)',
            backdropFilter: 'blur(20px)',
            width: 280,
            borderLeft: '1px solid rgba(0, 229, 255, 0.1)'
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: '#00e5ff' }}>
              <Close />
            </IconButton>
          </Box>
          <List>
            {navItems.map((item) => (
              <ListItem 
                key={item.label}
                component="div"
                onClick={() => {
                  const element = document.querySelector(item.href);
                  if (element) element.scrollIntoView({ behavior: 'smooth' });
                  setDrawerOpen(false);
                }}
                sx={{ 
                  color: 'rgba(255,255,255,0.7)',
                  '&:hover': { color: '#00e5ff' }
                }}
              >
                <ListItemText primary={item.label} />
              </ListItem>
            ))}
            <ListItem>
              <Button 
                fullWidth 
                variant="outlined" 
                onClick={() => {
                  navigate('/login');
                  setDrawerOpen(false);
                }}
                sx={{ 
                  borderColor: '#00e5ff', 
                  color: '#00e5ff',
                  '&:hover': {
                    borderColor: '#69f0ae',
                    boxShadow: '0 0 20px #00e5ff44'
                  }
                }}
              >
                Login
              </Button>
            </ListItem>
            <ListItem>
              <Button 
                fullWidth 
                variant="contained" 
                onClick={() => {
                  navigate('/signup');
                  setDrawerOpen(false);
                }}
                sx={{ 
                  background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                  boxShadow: '0 0 20px #00e5ff44',
                  '&:hover': {
                    boxShadow: '0 0 40px #00e5ff66'
                  }
                }}
              >
                Get Started
              </Button>
            </ListItem>
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box id="hero">
        <HeroSection />
      </Box>
      <Box id="features">
        <FeaturesSection />
      </Box>
      <Box id="how-it-works">
        <HowItWorksSection />
      </Box>
      <Box id="testimonials">
        <TestimonialsSection />
      </Box>
      <Box id="cta">
        <CTASection />
      </Box>
      
      <Footer />
    </Box>
  );
};