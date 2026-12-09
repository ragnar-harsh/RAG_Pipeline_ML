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
        background: 'rgba(10, 10, 15, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
        zIndex: (t) => t.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ minHeight: `${NAVBAR_HEIGHT}px !important`, gap: 1 }}>
        <IconButton
          onClick={onToggleSidebar}
          aria-label="toggle sidebar"
          sx={{
            color: '#00e5ff',
            border: '1px solid rgba(0,229,255,0.25)',
            borderRadius: 2,
            background: 'rgba(0,229,255,0.06)',
            '&:hover': { background: 'rgba(0,229,255,0.15)' },
          }}
        >
          {isMobile ? <MenuIcon /> : <MenuOpenIcon />}
        </IconButton>

        {/* Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1, flex: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 1.5,
              background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
              boxShadow: '0 0 16px rgba(0,229,255,0.5)',
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 18, color: '#000' }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 0.5,
              cursor: 'pointer'
            }}
            onClick={() => {navigate('/')}}
          >
            Neon·RAG Studio
          </Typography>
        </Box>

        {/* Right actions */}
        <Tooltip title="Notifications">
          <IconButton
            sx={{
              color: 'rgba(255,255,255,0.75)',
              '&:hover': { color: '#00e5ff' },
            }}
          >
            <Badge badgeContent={3} color="secondary">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        <IconButton
          onClick={handleOpen}
          sx={{ p: 0.5, ml: 0.5 }}
          aria-label="account menu"
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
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
                minWidth: 200,
                background: 'rgba(20,20,30,0.98)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(0,229,255,0.25)',
                color: '#fff',
              },
            },
          }}
        >
          <MenuItem onClick={handleClose}>
            <ListItemIcon>
              <PersonIcon fontSize="small" sx={{ color: '#00e5ff' }} />
            </ListItemIcon>
            Profile
          </MenuItem>
          <MenuItem onClick={handleClose}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" sx={{ color: '#00e5ff' }} />
            </ListItemIcon>
            Settings
          </MenuItem>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
          <MenuItem onClick={handleClose}>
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