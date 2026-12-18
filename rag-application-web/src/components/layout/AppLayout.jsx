// src/components/layout/AppLayout.jsx
import React, { useState } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { Outlet } from 'react-router-dom';
import TopNavbar from './TopNavbar';
import AppSidebar from './AppSidebar';
import ErrorBoundary from '../layout/ErrorBoundary';

const SIDEBAR_WIDTH = 260;
const SIDEBAR_COLLAPSED_WIDTH = 76;
const NAVBAR_HEIGHT = 64;

const AppLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Desktop: collapse-to-icon rail. Mobile: temporary drawer open/close.
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    if (isMobile) setMobileOpen((v) => !v);
    else setCollapsed((v) => !v);
  };

  const currentWidth = isMobile
    ? 0
    : collapsed
      ? SIDEBAR_COLLAPSED_WIDTH
      : SIDEBAR_WIDTH;

  return (
    // <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
    // AppLayout root Box
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        background: 'radial-gradient(circle at 20% 20%, #0a1f2e 0%, #03070f 100%)',
      }}
    >
      {/* Top Navbar spans full width */}
      <TopNavbar onToggleSidebar={toggleSidebar} isMobile={isMobile} />

      {/* Sidebar */}
      <AppSidebar
        isMobile={isMobile}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        width={SIDEBAR_WIDTH}
        collapsedWidth={SIDEBAR_COLLAPSED_WIDTH}
        navbarHeight={NAVBAR_HEIGHT}
      />

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          mt: `${NAVBAR_HEIGHT}px`,
          width: { md: `calc(100% - ${currentWidth}px)` },
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          p: { xs: 2, md: 3 },
        }}
      >
        <Box
          sx={{
            minHeight: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
            background:
              'radial-gradient(circle at 20% 20%, #0a1f2e 0%, #03070f 100%)',
            p: 3,
          }}
        >
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;