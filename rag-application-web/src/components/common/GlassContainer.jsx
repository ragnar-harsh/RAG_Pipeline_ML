// import React from 'react';
// import { Container, styled } from '@mui/material';

// const GlassStyled = styled(Container)(({ theme }) => ({
//   backdropFilter: 'blur(20px)',
//   WebkitBackdropFilter: 'blur(20px)',
//   backgroundColor: 'rgba(255,255,255,0.03)',
//   border: '1px solid rgba(0, 229, 255, 0.15)',
//   borderRadius: 32,
//   padding: theme.spacing(4),
//   boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
// }));

// export const GlassContainer = ({ children, ...props }) => {
//   return <GlassStyled {...props}>{children}</GlassStyled>;
// };







import React from 'react';
import { Container, styled } from '@mui/material';

export const GlassContainer = styled(Container)(({ theme }) => ({
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  backgroundColor: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(0, 229, 255, 0.15)',
  borderRadius: 32,
  padding: theme.spacing(4),
  boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
  position: 'relative',
  overflow: 'hidden',
}));