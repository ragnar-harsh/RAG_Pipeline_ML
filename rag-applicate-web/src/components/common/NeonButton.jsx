// import React from 'react';
// import { Button, styled } from '@mui/material';

// const NeonButtonStyled = styled(Button)(({ theme, variant }) => ({
//   borderRadius: 40,
//   padding: '12px 32px',
//   ...(variant === 'contained' && {
//     background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
//     boxShadow: '0 0 24px #00e5ff',
//     '&:hover': {
//       boxShadow: '0 0 40px #00e5ff',
//     }
//   }),
//   ...(variant === 'outlined' && {
//     borderColor: '#69f0ae',
//     color: '#69f0ae',
//     '&:hover': {
//       borderColor: '#00e5ff',
//       boxShadow: '0 0 20px #69f0ae',
//     }
//   })
// }));

// export const NeonButton = ({ children, ...props }) => {
//   return <NeonButtonStyled {...props}>{children}</NeonButtonStyled>;
// };








import React from 'react';
import { Button, styled } from '@mui/material';

export const NeonButton = styled(Button)(({ theme, variant }) => ({
  borderRadius: 40,
  padding: '12px 32px',
  fontWeight: 600,
  ...(variant === 'contained' && {
    background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
    boxShadow: '0 0 24px #00e5ff44',
    '&:hover': {
      boxShadow: '0 0 40px #00e5ff66',
      transform: 'translateY(-2px)',
    }
  }),
  ...(variant === 'outlined' && {
    borderColor: '#69f0ae',
    color: '#69f0ae',
    '&:hover': {
      borderColor: '#00e5ff',
      boxShadow: '0 0 20px #69f0ae44',
      transform: 'translateY(-2px)',
    }
  }),
  transition: 'all 0.3s ease',
}));