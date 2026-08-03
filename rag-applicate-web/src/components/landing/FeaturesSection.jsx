import React from 'react';
import { Box, Container, Grid, Typography, Card, CardContent, Icon, useTheme, useMediaQuery } from '@mui/material';
import { motion } from 'framer-motion';
import { 
  AutoAwesome, 
  Speed, 
  Security, 
  Storage,
  Psychology,
  IntegrationInstructions,
  Description,
  Analytics
} from '@mui/icons-material';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const features = [
  {
    icon: Psychology,
    title: 'Intelligent RAG Engine',
    description: 'Advanced retrieval-augmented generation with context awareness and semantic understanding.',
    color: '#00e5ff'
  },
  {
    icon: Speed,
    title: 'Lightning Fast Queries',
    description: 'Sub-second response times with optimized vector search and caching mechanisms.',
    color: '#69f0ae'
  },
  {
    icon: Security,
    title: 'Enterprise Security',
    description: 'End-to-end encryption, role-based access, and compliance with industry standards.',
    color: '#00e5ff'
  },
  {
    icon: Storage,
    title: 'Scalable Storage',
    description: 'Handle millions of documents with distributed storage and automatic indexing.',
    color: '#69f0ae'
  },
  {
    icon: IntegrationInstructions,
    title: 'API-First Design',
    description: 'RESTful APIs with WebSocket support for real-time applications and integrations.',
    color: '#00e5ff'
  },
  {
    icon: Analytics,
    title: 'Advanced Analytics',
    description: 'Track usage patterns, query performance, and document insights with detailed dashboards.',
    color: '#69f0ae'
  }
];

export const FeaturesSection = () => {
  const { ref, isVisible } = useScrollAnimation(0.1);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6, 
        ease: "easeOut"
      }
    }
  };

  return (
    <Box sx={{ 
      py: { xs: 6, md: 10 },
      background: 'linear-gradient(180deg, rgba(10, 15, 26, 0.95) 0%, rgba(3, 7, 15, 0.98) 100%)',
      borderTop: '1px solid rgba(0, 229, 255, 0.08)',
      borderBottom: '1px solid rgba(0, 229, 255, 0.08)'
    }}>
      <Container maxWidth="xl">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <Box textAlign="center" mb={6}>
            <Typography 
              variant="overline" 
              sx={{ 
                color: '#00e5ff', 
                letterSpacing: 2,
                fontWeight: 600
              }}
            >
              Features
            </Typography>
            <Typography 
              variant="h2" 
              sx={{ 
                fontSize: { xs: '2rem', md: '3.5rem' },
                background: 'linear-gradient(135deg, #00e5ff, #69f0ae)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
                fontWeight: 700
              }}
            >
              Built for the Future
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: 'rgba(255,255,255,0.6)', 
                maxWidth: '700px', 
                mx: 'auto',
                fontSize: '1.1rem'
              }}
            >
              Discover the power of modern RAG technology with features designed for developers and enterprises.
            </Typography>
          </Box>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
        >
          <Grid container spacing={3}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <motion.div variants={itemVariants}>
                  <Card sx={{ 
                    height: '100%',
                    backgroundColor: 'rgba(18, 30, 51, 0.3)',
                    backdropFilter: 'blur(10px)',
                    border: `1px solid ${feature.color}33`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-10px)',
                      boxShadow: `0 0 40px ${feature.color}22`,
                      borderColor: feature.color
                    }
                  }}>
                    <CardContent sx={{ p: 3 }}>
                      <Box 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          mb: 2,
                          gap: 1.5
                        }}
                      >
                        <Icon 
                          component={feature.icon} 
                          sx={{ 
                            fontSize: 40, 
                            color: feature.color,
                            filter: `drop-shadow(0 0 10px ${feature.color}44)`
                          }} 
                        />
                        <Typography variant="h6" sx={{ color: '#e0f7fa' }}>
                          {feature.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                        {feature.description}
                      </Typography>
                      <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box 
                          sx={{ 
                            width: 6, 
                            height: 6, 
                            borderRadius: '50%', 
                            bgcolor: feature.color,
                            boxShadow: `0 0 10px ${feature.color}`
                          }} 
                        />
                        <Typography variant="caption" sx={{ color: feature.color }}>
                          Available Now
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </motion.div>
      </Container>
    </Box>
  );
};