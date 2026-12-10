// components/ChatLayout.jsx
import React, { useState } from 'react';
import { Box, Drawer, IconButton, useMediaQuery, useTheme, Tooltip } from '@mui/material';
// import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Sidebar from './ChatSidebar';
import ChatWindowStream from './ChatWindowStream';
import ChatWindow from './ChatWindow';
import ConfigPanel from '../AgentPage/ConfigPanel';
import { useParams, useSearchParams } from 'react-router-dom';

const DRAWER_WIDTH = 280;
const CONFIG_WIDTH = 320;

const ChatLayout = () => {
  const theme = useTheme();
  const { projectId, agentId } = useParams();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [configOpen, setConfigOpen] = useState(!isTablet);
  const [selectedAgent, setSelectedAgent] = useState('general');
  const [selectedChat, setSelectedChat] = useState(null);

  const [searchParams] = useSearchParams();
  const isStream = searchParams.get('stream') !== 'false';

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const toggleConfig = () => setConfigOpen((prev) => !prev);

  // On permanent drawer, effective width is 0 when collapsed
  const sidebarWidth = isMobile ? 0 : sidebarOpen ? DRAWER_WIDTH : 0;
  const configWidth = isTablet ? 0 : configOpen ? CONFIG_WIDTH : 0;

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      {/* Animated Background */}
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          background:
            'radial-gradient(circle at 20% 50%, rgba(0, 229, 255, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 0, 229, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Mobile Menu Button (only when sidebar closed on mobile) */}
      {/* {isMobile && !sidebarOpen && (
        <IconButton
          onClick={() => setSidebarOpen(true)}
          sx={{
            position: 'fixed',
            top: 16,
            left: 16,
            zIndex: 1300,
            background: 'rgba(0, 229, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            '&:hover': { background: 'rgba(0, 229, 255, 0.2)' },
          }}
        >
          <MenuIcon />
        </IconButton>
      )} */}

      {/* ===== Sidebar ===== */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? sidebarOpen : true}
        onClose={() => setSidebarOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: sidebarWidth,
          flexShrink: 0,
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            background: 'rgba(10, 10, 15, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(0, 229, 255, 0.2)',
            overflow: 'hidden', // single inner scroll area lives in Sidebar
            ...(isMobile
              ? {}
              : {
                  width: sidebarOpen ? DRAWER_WIDTH : 0,
                  transition: theme.transitions.create('width', {
                    easing: theme.transitions.easing.sharp,
                    duration: theme.transitions.duration.enteringScreen,
                  }),
                }),
          },
        }}
      >
        <Sidebar
          selectedAgent={selectedAgent}
          setSelectedAgent={setSelectedAgent}
          selectedChat={selectedChat}
          setSelectedChat={setSelectedChat}
          onClose={() => isMobile && setSidebarOpen(false)}
        />
      </Drawer>

      {/* Sidebar toggle chevron (desktop, pinned to drawer's right edge) */}
      {!isMobile && (
        <Tooltip title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'} placement="right">
          <IconButton
            onClick={toggleSidebar}
            size="small"
            sx={{
              position: 'absolute',
              top: 78,
              left: sidebarWidth - 14,
              zIndex: 1300,
              width: 28,
              height: 28,
              background: 'rgba(10, 10, 15, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 229, 255, 0.4)',
              transition: theme.transitions.create('left', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
              '&:hover': { background: 'rgba(0, 229, 255, 0.2)' },
            }}
          >
            {sidebarOpen ? <ChevronLeftIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      )}

      {/* ===== Main Chat Area ===== */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1,
          minWidth: 0, // prevents flex overflow issues
        }}
      >
        <ChatWindow
          selectedAgent={selectedAgent}
          selectedChat={selectedChat}
          onToggleConfig={toggleConfig}
          onToggleSidebar={toggleSidebar}
          isMobile={isMobile}
          projectId={projectId}
          agentId={agentId}
        />
        {/* {isStream ? (
          <ChatWindowStream
            selectedAgent={selectedAgent}
            selectedChat={selectedChat}
            onToggleConfig={toggleConfig}
            onToggleSidebar={toggleSidebar}
            isMobile={isMobile}
            projectId={projectId}
            agentId={agentId}
          />
        ) : (
          <ChatWindow
            selectedAgent={selectedAgent}
            selectedChat={selectedChat}
            onToggleConfig={toggleConfig}
            onToggleSidebar={toggleSidebar}
            isMobile={isMobile}
            projectId={projectId}
            agentId={agentId}
          />
        )} */}
      </Box>

      {/* Config toggle chevron (desktop, pinned to config drawer's LEFT edge) */}
      {!isTablet && (
        <Tooltip
          title={configOpen ? 'Collapse configuration' : 'Expand configuration'}
          placement="left"
        >
          <IconButton
            onClick={toggleConfig}
            size="small"
            sx={{
              position: 'absolute',
              top: 78,
              right: configWidth - 14,
              zIndex: 1300,
              width: 28,
              height: 28,
              background: 'rgba(10, 10, 15, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 0, 229, 0.4)',
              transition: theme.transitions.create('right', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
              '&:hover': { background: 'rgba(255, 0, 229, 0.2)' },
            }}
          >
            {configOpen ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      )}

      {/* ===== Config Panel ===== */}
      <Drawer
        variant={isTablet ? 'temporary' : 'permanent'}
        anchor="right"
        open={isTablet ? configOpen : true}
        onClose={() => setConfigOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: configWidth,
          flexShrink: 0,
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          '& .MuiDrawer-paper': {
            width: CONFIG_WIDTH,
            boxSizing: 'border-box',
            background: 'rgba(10, 10, 15, 0.95)',
            backdropFilter: 'blur(20px)',
            borderLeft: '1px solid rgba(255, 0, 229, 0.2)',
            overflow: 'hidden',
            ...(isTablet
              ? {}
              : {
                  width: configOpen ? CONFIG_WIDTH : 0,
                  transition: theme.transitions.create('width', {
                    easing: theme.transitions.easing.sharp,
                    duration: theme.transitions.duration.enteringScreen,
                  }),
                }),
          },
        }}
      >
        <ConfigPanel
          selectedAgent={selectedAgent}
          onClose={isTablet ? () => setConfigOpen(false) : undefined}
          agentId={agentId}
          projectId={projectId}
        />
      </Drawer>
    </Box>
  );
};

export default ChatLayout;