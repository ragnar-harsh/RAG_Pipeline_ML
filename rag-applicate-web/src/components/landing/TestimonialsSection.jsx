import React from 'react';
import { Box, Container, Grid, Typography, Card, CardContent, Avatar, Rating, useTheme, useMediaQuery } from '@mui/material';
import { motion } from 'framer-motion';
import { FormatQuote } from '@mui/icons-material';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'CTO, TechCorp',
    avatar: 'S',
    content: 'RAG·Neon transformed how we handle knowledge management. The accuracy and speed are unmatched.',
    rating: 5,
    color: '#00e5ff'
  },
  {
    name: 'Michael Chen',
    role: 'Lead Developer, AI Solutions',
    avatar: 'M',
    content: 'The API integration was seamless. Our team was able to deploy RAG features in just a few days.',
    rating: 5,
    color: '#69f0ae'
  },
  {
    name: 'Emily Rodriguez',
    role: 'Data Scientist, Research Lab',
    avatar: 'E',
    content: 'The semantic search capabilities are revolutionary. We\'ve discovered insights we never knew existed.',
    rating: 5,
    color: '#00e5ff'
  }
];

export const TestimonialsSection = () => {
  const { ref, isVisible } = useScrollAnimation(0.1);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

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
              Testimonials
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
              Trusted by Innovators
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: 'rgba(255,255,255,0.6)', 
                maxWidth: '600px', 
                mx: 'auto'
              }}
            >
              See what our users say about their experience with RAG·Neon.
            </Typography>
          </Box>
        </motion.div>

        <Grid container spacing={3}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={4} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.2 }}
              >
                <Card sx={{ 
                  height: '100%',
                  backgroundColor: 'rgba(18, 30, 51, 0.4)',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${testimonial.color}33`,
                  position: 'relative',
                  overflow: 'visible',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 0 40px ${testimonial.color}22`
                  }
                }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ 
                      position: 'absolute', 
                      top: -15, 
                      left: 20,
                      color: testimonial.color,
                      opacity: 0.3,
                      fontSize: 60
                    }}>
                      <FormatQuote sx={{ fontSize: 60 }} />
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      <Rating value={testimonial.rating} readOnly sx={{ color: '#69f0ae', mb: 2 }} />
                      <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', fontStyle: 'italic', mb: 3 }}>
                        "{testimonial.content}"
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ 
                          bgcolor: testimonial.color,
                          color: '#0a1f2e',
                          fontWeight: 'bold',
                          boxShadow: `0 0 20px ${testimonial.color}44`
                        }}>
                          {testimonial.avatar}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ color: '#e0f7fa', fontWeight: 600 }}>
                            {testimonial.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {testimonial.role}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};