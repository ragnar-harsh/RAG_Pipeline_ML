// components/ChatLayout.jsx
import React, { useState } from 'react';
import { Box, Drawer, IconButton, useMediaQuery, useTheme } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Sidebar from './ChatSidebar';
import ChatWindowStream from './ChatWindowStream';
import ChatWindow from './ChatWindow';
import ConfigPanel from '../AgentPage/ConfigPanel';
import { useParams } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';



const DRAWER_WIDTH = 280;
const CONFIG_WIDTH = 320;

// const ChatLayout = (projectId, agentId) => {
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

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      {/* Animated Background */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 20% 50%, rgba(0, 229, 255, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 0, 229, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Mobile Menu Button */}
      {isMobile && (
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
      )}

      {/* Sidebar */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        sx={{
          width: sidebarOpen && !isMobile ? DRAWER_WIDTH : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            background: 'rgba(10, 10, 15, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(0, 229, 255, 0.2)',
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

      {/* Main Chat Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', zIndex: 1 }}>
        {isStream ?

          <ChatWindowStream
            selectedAgent={selectedAgent}
            selectedChat={selectedChat}
            onToggleConfig={() => setConfigOpen(!configOpen)}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            isMobile={isMobile}
            projectId={projectId}
            agentId={agentId}
          /> 
          :
          <ChatWindow
            selectedAgent={selectedAgent}
            selectedChat={selectedChat}
            onToggleConfig={() => setConfigOpen(!configOpen)}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            isMobile={isMobile}
            projectId={projectId}
            agentId={agentId}
          />
        }
      </Box>

      {/* Config Panel */}
      <Drawer
        variant={isTablet ? 'temporary' : 'permanent'}
        anchor="right"
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        sx={{
          width: configOpen && !isTablet ? CONFIG_WIDTH : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: CONFIG_WIDTH,
            boxSizing: 'border-box',
            background: 'rgba(10, 10, 15, 0.95)',
            backdropFilter: 'blur(20px)',
            borderLeft: '1px solid rgba(255, 0, 229, 0.2)',
          },
        }}
      >
        <ConfigPanel
          selectedAgent={selectedAgent}
          onClose={() => isTablet && setConfigOpen(false)}
          agentId={agentId}
          projectId={projectId}
        />
      </Drawer>
    </Box>
  );
};

export default ChatLayout;