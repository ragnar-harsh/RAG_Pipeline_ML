import React from 'react';
import { Box, Container, Grid, Typography, IconButton, Stack, Divider } from '@mui/material';
import { 
  GitHub, 
  LinkedIn, 
  Twitter, 
  YouTube, 
  Email,
  Description,
  Dashboard as DashboardIcon,
  Storage,
  Security
} from '@mui/icons-material';

export const Footer = () => {
  return (
    <Box sx={{ 
      bgcolor: 'rgba(10, 15, 26, 0.95)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(0, 229, 255, 0.15)',
      py: 6,
      mt: 'auto'
    }}>
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h5" sx={{ 
              background: 'linear-gradient(135deg, #00e5ff, #69f0ae)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2
            }}>
              RAG·Neon
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mb: 2 }}>
              Building the future of intelligent document retrieval with cutting-edge RAG technology and stunning neon aesthetics.
            </Typography>
            <Stack direction="row" spacing={1}>
              <IconButton sx={{ color: '#00e5ff' }}><GitHub /></IconButton>
              <IconButton sx={{ color: '#00e5ff' }}><LinkedIn /></IconButton>
              <IconButton sx={{ color: '#00e5ff' }}><Twitter /></IconButton>
              <IconButton sx={{ color: '#00e5ff' }}><YouTube /></IconButton>
              <IconButton sx={{ color: '#00e5ff' }}><Email /></IconButton>
            </Stack>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" sx={{ color: '#00e5ff', fontWeight: 600, mb: 2 }}>
              Product
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Features
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Pricing
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Documentation
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Changelog
              </Typography>
            </Stack>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" sx={{ color: '#69f0ae', fontWeight: 600, mb: 2 }}>
              Company
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                About
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Blog
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Careers
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Contact
              </Typography>
            </Stack>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" sx={{ color: '#00e5ff', fontWeight: 600, mb: 2 }}>
              Resources
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                API Reference
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                SDKs
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Tutorials
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Community
              </Typography>
            </Stack>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" sx={{ color: '#69f0ae', fontWeight: 600, mb: 2 }}>
              Legal
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Privacy
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Terms
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Security
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#69f0ae', cursor: 'pointer' } }}>
                Cookies
              </Typography>
            </Stack>
          </Grid>
        </Grid>
        
        <Divider sx={{ my: 4, borderColor: 'rgba(0, 229, 255, 0.1)' }} />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
            © 2026 RAG·Neon. All rights reserved. Built with ❤️ and neon.
          </Typography>
          <Stack direction="row" spacing={2}>
            <Security sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
            <Storage sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
            <Description sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
            <DashboardIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};