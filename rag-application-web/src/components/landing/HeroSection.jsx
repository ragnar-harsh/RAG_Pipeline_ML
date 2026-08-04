import React from 'react';
import { Box, Typography, Stack, Chip, useMediaQuery, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { GlassContainer } from '../common/GlassContainer';
import { NeonButton } from '../common/NeonButton';
import { useNavigate } from 'react-router-dom';
import { 
  Description, 
  Dashboard as DashboardIcon, 
  AccountCircle, 
  CreateNewFolder,
  AutoAwesome,
  Speed,
  Security
} from '@mui/icons-material';
import { ReactTyped } from 'react-typed';

export const HeroSection = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.8, 
        ease: "easeOut",
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at 10% 30%, #0a1f2e 0%, #03070f 90%)',
      p: 3,
      pt: { xs: 10, md: 6 },
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background particles */}
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              width: Math.random() * 4 + 2,
              height: Math.random() * 4 + 2,
              background: Math.random() > 0.5 ? '#00e5ff' : '#69f0ae',
              borderRadius: '50%',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: 0.3,
              boxShadow: `0 0 ${Math.random() * 20 + 10}px ${Math.random() > 0.5 ? '#00e5ff' : '#69f0ae'}`
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 20, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: Math.random() * 5 + 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </Box>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ width: '100%' }}
      >
        <GlassContainer maxWidth="lg">
          <Box textAlign="center" py={{ xs: 2, md: 4 }}>
            <motion.div variants={itemVariants}>
              <Chip 
                icon={<AutoAwesome sx={{ color: '#00e5ff' }} />}
                label="RAG 2.0 Preview" 
                sx={{ 
                  bgcolor: 'rgba(0,229,255,0.15)', 
                  color: '#b2ebf2',
                  mb: 3,
                  '& .MuiChip-icon': { color: '#00e5ff' }
                }} 
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography 
                variant="h1" 
                component="h1" 
                sx={{ 
                  fontSize: { xs: '2.5rem', sm: '3.5rem', md: '5rem' },
                  background: 'linear-gradient(135deg, #00e5ff 0%, #69f0ae 80%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 60px rgba(0,229,255,0.2)',
                  mb: 2,
                  fontWeight: 800
                }}
              >
                RAG·Neon
              </Typography>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Box sx={{ mb: 4, minHeight: '60px' }}>
                <Typography variant="h4" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 300 }}>
                  <ReactTyped
                    strings={[
                      'Intelligent Document Retrieval',
                      'Neon-Powered AI Assistant',
                      'Real-time Knowledge Extraction',
                      'Semantic Search Engine'
                    ]}
                    typeSpeed={50}
                    backSpeed={30}
                    loop
                  />
                </Typography>
              </Box>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.6)', maxWidth: '800px', mx: 'auto', mb: 4, fontSize: '1.1rem' }}>
                Transform how you interact with documents using our advanced RAG (Retrieval-Augmented Generation) technology.
                Experience lightning-fast, context-aware responses with stunning neon visual effects.
              </Typography>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={3} 
                justifyContent="center"
                sx={{ mb: 4 }}
              >
                <NeonButton 
                  variant="contained" 
                  size="large" 
                  startIcon={<AccountCircle />}
                  onClick={() => navigate('/login')}
                  sx={{ 
                    px: 5,
                    py: 1.5,
                    fontSize: '1.1rem'
                  }}
                >
                  Get Started
                </NeonButton>
                <NeonButton 
                  variant="outlined" 
                  size="large" 
                  startIcon={<CreateNewFolder />}
                  onClick={() => navigate('/signup')}
                  sx={{ 
                    px: 5,
                    py: 1.5,
                    fontSize: '1.1rem'
                  }}
                >
                  Sign Up Free
                </NeonButton>
              </Stack>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={2} 
                justifyContent="center"
                sx={{ flexWrap: 'wrap', gap: 1 }}
              >
                <Chip 
                  icon={<Description />} 
                  label="RAG Ready" 
                  sx={{ bgcolor: 'rgba(0,229,255,0.15)', color: '#b2ebf2' }} 
                />
                <Chip 
                  icon={<DashboardIcon />} 
                  label="Projects" 
                  sx={{ bgcolor: 'rgba(105,240,174,0.15)', color: '#b9f6ca' }} 
                />
                <Chip 
                  icon={<Speed />} 
                  label="Lightning Fast" 
                  sx={{ bgcolor: 'rgba(0,229,255,0.12)', color: '#b2ebf2' }} 
                />
                <Chip 
                  icon={<Security />} 
                  label="Secure" 
                  sx={{ bgcolor: 'rgba(105,240,174,0.12)', color: '#b9f6ca' }} 
                />
              </Stack>
            </motion.div>
          </Box>
        </GlassContainer>
      </motion.div>
    </Box>
  );
};