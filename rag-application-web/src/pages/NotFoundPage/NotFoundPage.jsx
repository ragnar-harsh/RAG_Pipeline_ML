// src/pages/NotFoundPage.jsx
import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchOffIcon from '@mui/icons-material/SearchOff';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const [particles] = useState(() =>
    Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 2 + Math.random() * 4,
      delay: Math.random() * 4,
      duration: 6 + Math.random() * 6,
      color: Math.random() > 0.5 ? '#00e5ff' : '#ff00e5',
    }))
  );

  // Slight parallax on mouse move
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      setOffset({ x, y });
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 20% 30%, rgba(0,229,255,0.15) 0%, transparent 45%),' +
          'radial-gradient(circle at 80% 70%, rgba(255,0,229,0.15) 0%, transparent 45%),' +
          '#08080c',
        px: 2,
      }}
    >
      {/* Animated grid */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(0,229,255,0.06) 1px, transparent 1px),' +
            'linear-gradient(90deg, rgba(0,229,255,0.06) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          maskImage:
            'radial-gradient(circle at center, black 20%, transparent 75%)',
          WebkitMaskImage:
            'radial-gradient(circle at center, black 20%, transparent 75%)',
          animation: 'gridPulse 8s ease-in-out infinite',
          '@keyframes gridPulse': {
            '0%, 100%': { opacity: 0.6 },
            '50%': { opacity: 1 },
          },
        }}
      />

      {/* Floating particles */}
      {particles.map((p) => (
        <Box
          key={p.id}
          sx={{
            position: 'absolute',
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
            opacity: 0.6,
            animation: `float${p.id} ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
            [`@keyframes float${p.id}`]: {
              '0%, 100%': { transform: 'translate(0, 0)', opacity: 0.3 },
              '50%': {
                transform: `translate(${(p.id % 2 ? 1 : -1) * 30}px, -40px)`,
                opacity: 0.8,
              },
            },
          }}
        />
      ))}

      {/* Content */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          maxWidth: 560,
          transform: `translate(${offset.x * 0.3}px, ${offset.y * 0.3}px)`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        {/* Icon badge */}
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 72,
            height: 72,
            mb: 3,
            borderRadius: '50%',
            background: 'rgba(0,229,255,0.08)',
            border: '1px solid rgba(0,229,255,0.35)',
            boxShadow: '0 0 40px rgba(0,229,255,0.35)',
            animation: 'pulseIcon 3s ease-in-out infinite',
            '@keyframes pulseIcon': {
              '0%, 100%': { boxShadow: '0 0 24px rgba(0,229,255,0.25)' },
              '50%': { boxShadow: '0 0 48px rgba(0,229,255,0.6)' },
            },
          }}
        >
          <SearchOffIcon sx={{ fontSize: 36, color: '#00e5ff' }} />
        </Box>

        {/* 404 glitch title */}
        <Box sx={{ position: 'relative', display: 'inline-block', mb: 1 }}>
          <Typography
            sx={{
              fontSize: { xs: '5rem', sm: '7rem' },
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: 4,
              background: 'linear-gradient(45deg, #00e5ff 0%, #ff00e5 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 24px rgba(0,229,255,0.45))',
            }}
          >
            404
          </Typography>
          {/* Glitch layers */}
          <Typography
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              fontSize: { xs: '5rem', sm: '7rem' },
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: 4,
              color: '#ff00e5',
              opacity: 0.5,
              mixBlendMode: 'screen',
              animation: 'glitchA 2.5s infinite linear alternate-reverse',
              '@keyframes glitchA': {
                '0%, 90%, 100%': { transform: 'translate(0)' },
                '92%': { transform: 'translate(-3px, 2px)' },
                '94%': { transform: 'translate(3px, -2px)' },
                '96%': { transform: 'translate(-2px, -1px)' },
              },
            }}
          >
            404
          </Typography>
          <Typography
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              fontSize: { xs: '5rem', sm: '7rem' },
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: 4,
              color: '#00e5ff',
              opacity: 0.35,
              mixBlendMode: 'screen',
              animation: 'glitchB 3s infinite linear alternate-reverse',
              '@keyframes glitchB': {
                '0%, 88%, 100%': { transform: 'translate(0)' },
                '90%': { transform: 'translate(2px, -2px)' },
                '93%': { transform: 'translate(-2px, 2px)' },
              },
            }}
          >
            404
          </Typography>
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: 1.5,
            color: 'rgba(255,255,255,0.95)',
            letterSpacing: 0.5,
          }}
        >
          Page Not Found
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255,255,255,0.6)',
            mb: 5,
            maxWidth: 420,
            mx: 'auto',
            lineHeight: 1.7,
          }}
        >
          The page you're looking for has drifted into the void. It may have
          been moved, deleted, or never existed at all.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={() => navigate('/')}
            sx={{
              px: 3.5,
              py: 1.3,
              fontWeight: 700,
              color: '#000',
              background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
              boxShadow: '0 0 24px rgba(0,229,255,0.5)',
              '&:hover': {
                background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
                boxShadow: '0 0 40px rgba(0,229,255,0.85)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.25s ease',
            }}
          >
            Back to Home
          </Button>

          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              px: 3.5,
              py: 1.3,
              fontWeight: 600,
              color: '#ff00e5',
              borderColor: 'rgba(255,0,229,0.5)',
              '&:hover': {
                borderColor: '#ff00e5',
                background: 'rgba(255,0,229,0.1)',
                boxShadow: '0 0 24px rgba(255,0,229,0.4)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.25s ease',
            }}
          >
            Go Back
          </Button>
        </Stack>

        {/* Footer hint */}
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 6,
            color: 'rgba(255,255,255,0.3)',
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          Error 404 · RAG Studio
        </Typography>
      </Box>
    </Box>
  );
};

export default NotFoundPage;