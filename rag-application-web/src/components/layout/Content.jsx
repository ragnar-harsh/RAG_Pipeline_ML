// src/components/layout/ContentPage.jsx
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';

const NAVBAR_HEIGHT = 64;

const ContentPage = () => {
  return (
    <Box
      sx={{
        minHeight: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
        background:
          'radial-gradient(circle at 20% 20%, #0a1f2e 0%, #03070f 100%)',
        p: 3,
      }}
    >
      <Outlet />
    </Box>
  );
};

export default ContentPage;