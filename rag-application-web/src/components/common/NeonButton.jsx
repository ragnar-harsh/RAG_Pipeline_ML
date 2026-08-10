import React from 'react';
import { Button, styled } from '@mui/material';

// import { Button } from '@mui/material';
// import { styled } from '@mui/material/styles';

// Color themes mapped by action intent
const intentStyles = {
  primary: {
    main: '#00e5ff',
    gradient: 'linear-gradient(45deg, #00e5ff, #0091ea)',
  },
  logout: {
    main: '#ff1744',
    gradient: 'linear-gradient(45deg, #ff1744, #d50000)',
  },
  cancel: {
    main: '#ff9100',
    gradient: 'linear-gradient(45deg, #ff9100, #ff3d00)',
  },
  refresh: {
    main: '#00e676',
    gradient: 'linear-gradient(45deg, #00e676, #00b0ff)',
  },
  search: {
    main: '#d500f9',
    gradient: 'linear-gradient(45deg, #d500f9, #651fff)',
  },
};

export const NeonButton = styled(Button, {
  // Prevent custom 'intent' prop from rendering as an attribute on the underlying <button> DOM node
  shouldForwardProp: (prop) => prop !== 'intent',
})(({ variant = 'contained', intent = 'primary' }) => {
  const colors = intentStyles[intent] || intentStyles.primary;

  return {
    borderRadius: 40,
    padding: '12px 32px',
    fontWeight: 600,
    textTransform: 'none',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',

    // Contained Variant (Solid Gradient Fill + Glow)
    ...(variant === 'contained' && {
      background: colors.gradient,
      color: '#fff',
      boxShadow: `0 0 20px ${colors.main}55`,
      '&:hover': {
        background: colors.gradient,
        boxShadow: `0 0 35px ${colors.main}aa, 0 0 10px ${colors.main}`,
        transform: 'translateY(-2px)',
      },
      '&:active': {
        transform: 'translateY(0)',
        boxShadow: `0 0 15px ${colors.main}77`,
      },
    }),

    // Outlined Variant (Transparent Fill + Neon Border)
    ...(variant === 'outlined' && {
      borderColor: colors.main,
      color: colors.main,
      background: 'transparent',
      boxShadow: `0 0 10px ${colors.main}22`,
      '&:hover': {
        borderColor: colors.main,
        background: `${colors.main}11`,
        boxShadow: `0 0 25px ${colors.main}88, inset 0 0 10px ${colors.main}33`,
        transform: 'translateY(-2px)',
      },
      '&:active': {
        transform: 'translateY(0)',
      },
    }),

    // Text Variant (Subtle Text Glow)
    ...(variant === 'text' && {
      color: colors.main,
      '&:hover': {
        background: `${colors.main}15`,
        textShadow: `0 0 8px ${colors.main}`,
        transform: 'translateY(-1px)',
      },
    }),
  };
});





// import React from 'react';
// import { Button, styled } from '@mui/material';

// export const NeonButton = styled(Button)(({ theme, variant }) => ({
//   borderRadius: 40,
//   padding: '12px 32px',
//   fontWeight: 600,
//   ...(variant === 'contained' && {
//     background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
//     boxShadow: '0 0 24px #00e5ff44',
//     '&:hover': {
//       boxShadow: '0 0 40px #00e5ff66',
//       transform: 'translateY(-2px)',
//     }
//   }),
//   ...(variant === 'outlined' && {
//     borderColor: '#69f0ae',
//     color: '#69f0ae',
//     '&:hover': {
//       borderColor: '#00e5ff',
//       boxShadow: '0 0 20px #69f0ae44',
//       transform: 'translateY(-2px)',
//     }
//   }),
//   transition: 'all 0.3s ease',
// }));