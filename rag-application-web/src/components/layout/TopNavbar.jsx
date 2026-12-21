// src/components/layout/TopNavbar.jsx
import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Tooltip,
  Badge,
  Chip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useNavigate } from 'react-router-dom';

const NAVBAR_HEIGHT = 64;

const glassIconButtonSx = {
  color: '#00e5ff',
  border: '1px solid rgba(0,229,255,0.25)',
  borderRadius: 2,
  background: 'rgba(0,229,255,0.06)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  transition: 'all 0.2s ease',
  '&:hover': {
    background: 'rgba(0,229,255,0.16)',
    borderColor: 'rgba(0,229,255,0.55)',
    boxShadow: '0 0 16px rgba(0,229,255,0.35)',
  },
};

const TopNavbar = ({ onToggleSidebar, isMobile }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        height: NAVBAR_HEIGHT,
        justifyContent: 'center',
        // Glass surface
        background:
          'linear-gradient(180deg, rgba(12,16,24,0.68) 0%, rgba(8,12,18,0.78) 100%)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        borderBottom: '1px solid rgba(0,229,255,0.22)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 32px rgba(0,0,0,0.35)',
        zIndex: (t) => t.zIndex.drawer + 1,
        // Iridescent sheen
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(120% 120% at 0% 50%, rgba(0,229,255,0.10), transparent 55%), radial-gradient(120% 120% at 100% 50%, rgba(255,0,229,0.08), transparent 55%)',
        },
      }}
    >
      <Toolbar
        sx={{
          minHeight: `${NAVBAR_HEIGHT}px !important`,
          gap: 1,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <IconButton
          onClick={onToggleSidebar}
          aria-label="toggle sidebar"
          sx={glassIconButtonSx}
        >
          {isMobile ? <MenuIcon /> : <MenuOpenIcon />}
        </IconButton>

        {/* Brand */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            ml: 1,
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 34,
              height: 34,
              borderRadius: 1.5,
              background: 'linear-gradient(135deg, #00e5ff, #ff00e5)',
              boxShadow: '0 0 18px rgba(0,229,255,0.5)',
              flexShrink: 0,
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 18, color: '#000' }} />
          </Box>
          <Typography
            variant="h6"
            noWrap
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 0.5,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            Neon·RAG Studio
          </Typography>
          {!isMobile && (
            <Chip
              label="v1.0"
              size="small"
              sx={{
                ml: 0.5,
                height: 20,
                fontSize: '0.62rem',
                fontWeight: 600,
                color: 'rgba(224,247,250,0.75)',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(6px)',
              }}
            />
          )}
        </Box>

        {/* Right actions */}
        <Tooltip title="Notifications">
          <IconButton
            sx={{
              color: 'rgba(255,255,255,0.75)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 2,
              background: 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              transition: 'all 0.2s ease',
              '&:hover': {
                color: '#00e5ff',
                borderColor: 'rgba(0,229,255,0.45)',
                background: 'rgba(0,229,255,0.1)',
                boxShadow: '0 0 14px rgba(0,229,255,0.3)',
              },
            }}
          >
            <Badge
              badgeContent={3}
              sx={{
                '& .MuiBadge-badge': {
                  background: 'linear-gradient(45deg, #ff00e5, #ff5c8a)',
                  color: '#fff',
                  fontWeight: 700,
                  boxShadow: '0 0 10px rgba(255,0,229,0.6)',
                },
              }}
            >
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        <IconButton
          onClick={handleOpen}
          sx={{
            p: 0.5,
            ml: 0.5,
            borderRadius: 2,
            border: '1px solid rgba(0,229,255,0.2)',
            background: 'rgba(0,229,255,0.05)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: 'rgba(0,229,255,0.5)',
              boxShadow: '0 0 14px rgba(0,229,255,0.3)',
            },
          }}
          aria-label="account menu"
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              background: 'linear-gradient(135deg, #00e5ff, #ff00e5)',
              fontWeight: 700,
              color: '#000',
            }}
          >
            U
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                minWidth: 220,
                background:
                  'linear-gradient(180deg, rgba(16,20,28,0.82) 0%, rgba(10,14,20,0.9) 100%)',
                backdropFilter: 'blur(24px) saturate(160%)',
                WebkitBackdropFilter: 'blur(24px) saturate(160%)',
                border: '1px solid rgba(0,229,255,0.28)',
                borderRadius: 2.5,
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.06), 0 16px 40px rgba(0,0,0,0.5)',
                color: '#fff',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background:
                    'radial-gradient(120% 80% at 100% 0%, rgba(0,229,255,0.10), transparent 60%)',
                },
              },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.25, position: 'relative', zIndex: 1 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
              Signed in as
            </Typography>
            <Typography variant="body2" sx={{ color: '#e0f7fa', fontWeight: 600 }}>
              user@neon.rag
            </Typography>
          </Box>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

          <MenuItem
            onClick={handleClose}
            sx={{
              position: 'relative',
              zIndex: 1,
              gap: 1,
              '&:hover': { background: 'rgba(0,229,255,0.1)' },
            }}
          >
            <ListItemIcon>
              <PersonIcon fontSize="small" sx={{ color: '#00e5ff' }} />
            </ListItemIcon>
            Profile
          </MenuItem>
          <MenuItem
            onClick={handleClose}
            sx={{
              position: 'relative',
              zIndex: 1,
              gap: 1,
              '&:hover': { background: 'rgba(0,229,255,0.1)' },
            }}
          >
            <ListItemIcon>
              <SettingsIcon fontSize="small" sx={{ color: '#00e5ff' }} />
            </ListItemIcon>
            Settings
          </MenuItem>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
          <MenuItem
            onClick={handleClose}
            sx={{
              position: 'relative',
              zIndex: 1,
              gap: 1,
              '&:hover': { background: 'rgba(255,92,138,0.12)' },
            }}
          >
            <ListItemIcon>
              <LogoutIcon fontSize="small" sx={{ color: '#ff5c8a' }} />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default TopNavbar;