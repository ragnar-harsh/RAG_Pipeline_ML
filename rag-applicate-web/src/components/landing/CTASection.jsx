import React from 'react';
import { Box, Container, Typography, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import { GlassContainer } from '../common/GlassContainer';
import { NeonButton } from '../common/NeonButton';
import { useNavigate } from 'react-router-dom';
import { AutoAwesome, ArrowForward } from '@mui/icons-material';

export const CTASection = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ 
      py: { xs: 6, md: 10 },
      background: 'radial-gradient(circle at 50% 50%, rgba(0, 229, 255, 0.05) 0%, transparent 70%)'
    }}>
      <Container maxWidth="md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <GlassContainer sx={{ textAlign: 'center', py: 6 }}>
            <Box sx={{ position: 'relative' }}>
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
                <AutoAwesome sx={{ 
                  fontSize: 60, 
                  color: '#00e5ff',
                  mb: 2,
                  filter: 'drop-shadow(0 0 30px rgba(0, 229, 255, 0.3))'
                }} />
              </motion.div>
            </Box>
            
            <Typography 
              variant="h3" 
              sx={{ 
                fontSize: { xs: '2rem', md: '3rem' },
                color: '#e0f7fa',
                fontWeight: 700,
                mb: 2
              }}
            >
              Ready to Transform Your <br />
              <span style={{ color: '#00e5ff' }}>Document Experience?</span>
            </Typography>
            
            <Typography 
              variant="body1" 
              sx={{ 
                color: 'rgba(255,255,255,0.7)', 
                maxWidth: '500px', 
                mx: 'auto',
                mb: 4,
                fontSize: '1.1rem'
              }}
            >
              Join thousands of users who are already leveraging the power of RAG·Neon for their document intelligence needs.
            </Typography>
            
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              spacing={3} 
              justifyContent="center"
            >
              <NeonButton 
                variant="contained" 
                size="large" 
                endIcon={<ArrowForward />}
                onClick={() => navigate('/signup')}
                sx={{ 
                  px: 5,
                  py: 1.5,
                  fontSize: '1.1rem',
                  background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                  boxShadow: '0 0 40px #00e5ff44'
                }}
              >
                Start Free Trial
              </NeonButton>
              <NeonButton 
                variant="outlined" 
                size="large"
                onClick={() => window.location.href = '#features'}
                sx={{ 
                  px: 5,
                  py: 1.5,
                  fontSize: '1.1rem'
                }}
              >
                Learn More
              </NeonButton>
            </Stack>
            
            <Box sx={{ mt: 4 }}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>
                No credit card required · Free 14-day trial · Cancel anytime
              </Typography>
            </Box>
          </GlassContainer>
        </motion.div>
      </Container>
    </Box>
  );
};