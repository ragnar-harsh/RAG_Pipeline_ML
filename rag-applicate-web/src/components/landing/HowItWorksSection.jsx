import React from 'react';
import { Box, Container, Grid, Typography, Stepper, Step, StepLabel, StepContent, Paper, Icon, useTheme, useMediaQuery } from '@mui/material';
import { motion } from 'framer-motion';
import { 
  UploadFile, 
  Search, 
  Psychology, 
  AutoAwesome,
  CheckCircle
} from '@mui/icons-material';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

const steps = [
  {
    icon: UploadFile,
    title: 'Upload Documents',
    description: 'Upload your documents in various formats (PDF, DOCX, TXT, HTML). Our system automatically processes and indexes them for intelligent retrieval.',
    color: '#00e5ff'
  },
  {
    icon: Search,
    title: 'Semantic Search',
    description: 'Ask questions in natural language. Our RAG engine understands context and retrieves the most relevant information from your documents.',
    color: '#69f0ae'
  },
  {
    icon: Psychology,
    title: 'AI Processing',
    description: 'Advanced language models analyze and synthesize information from multiple sources to generate accurate, context-aware responses.',
    color: '#00e5ff'
  },
  {
    icon: AutoAwesome,
    title: 'Get Insights',
    description: 'Receive comprehensive answers with citations, source references, and related document suggestions. Export insights for further analysis.',
    color: '#69f0ae'
  }
];

export const HowItWorksSection = () => {
  const { ref, isVisible } = useScrollAnimation(0.1);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box sx={{ 
      py: { xs: 6, md: 10 },
      background: 'radial-gradient(circle at 30% 50%, rgba(0, 229, 255, 0.03) 0%, transparent 70%)'
    }}>
      <Container maxWidth="lg">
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
                color: '#69f0ae', 
                letterSpacing: 2,
                fontWeight: 600
              }}
            >
              How It Works
            </Typography>
            <Typography 
              variant="h2" 
              sx={{ 
                fontSize: { xs: '2rem', md: '3.5rem' },
                color: '#e0f7fa',
                mb: 2,
                fontWeight: 700
              }}
            >
              Simple <span style={{ color: '#00e5ff' }}>4-Step</span> Process
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: 'rgba(255,255,255,0.6)', 
                maxWidth: '600px', 
                mx: 'auto'
              }}
            >
              Get started with RAG·Neon in minutes. Upload, search, and discover insights from your documents.
            </Typography>
          </Box>
        </motion.div>

        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Paper sx={{ 
              p: 4,
              backgroundColor: 'rgba(18, 30, 51, 0.3)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(0, 229, 255, 0.15)',
              borderRadius: 4
            }}>
              <Stepper orientation="vertical">
                {steps.map((step, index) => (
                  <Step key={index} active={true}>
                    <StepLabel
                      StepIconComponent={() => (
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: `${step.color}22`,
                          border: `2px solid ${step.color}`,
                          color: step.color,
                          boxShadow: `0 0 20px ${step.color}33`
                        }}>
                          <Icon component={step.icon} sx={{ fontSize: 20 }} />
                        </Box>
                      )}
                    >
                      <Typography variant="h6" sx={{ color: '#e0f7fa' }}>
                        {step.title}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2 }}>
                        {step.description}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle sx={{ color: step.color, fontSize: 16 }} />
                        <Typography variant="caption" sx={{ color: step.color }}>
                          Step {index + 1} of 4
                        </Typography>
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <Box sx={{ 
                p: 4,
                background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.05), rgba(105, 240, 174, 0.05))',
                borderRadius: 4,
                border: '1px solid rgba(0, 229, 255, 0.1)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <Box sx={{ 
                  position: 'absolute', 
                  top: -50, 
                  right: -50, 
                  width: 200, 
                  height: 200, 
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(0, 229, 255, 0.1), transparent)',
                  filter: 'blur(40px)'
                }} />
                <Typography variant="h5" sx={{ color: '#00e5ff', mb: 3, fontWeight: 600 }}>
                  Why RAG·Neon?
                </Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', mb: 3 }}>
                  Our platform combines cutting-edge retrieval techniques with powerful language models to deliver unprecedented accuracy and speed.
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {[
                    '98% accuracy in document retrieval',
                    'Process millions of documents instantly',
                    'Enterprise-grade security and compliance',
                    'Seamless integration with existing tools'
                  ].map((item, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CheckCircle sx={{ color: '#69f0ae', fontSize: 20 }} />
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                        {item}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <Box sx={{ 
                  mt: 3, 
                  p: 2, 
                  borderRadius: 2,
                  background: 'rgba(0, 229, 255, 0.05)',
                  border: '1px solid rgba(0, 229, 255, 0.1)'
                }}>
                  <Typography variant="body2" sx={{ color: '#69f0ae', fontStyle: 'italic' }}>
                    "RAG·Neon reduced our document processing time by 70% while improving accuracy by 45%."
                  </Typography>
                </Box>
              </Box>
            </motion.div>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};