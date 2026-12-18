// src/components/layout/AppSidebar.jsx
import React from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Divider,
  Typography,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import MemoryIcon from '@mui/icons-material/Memory';
import StorageIcon from '@mui/icons-material/Storage';
import PeopleIcon from '@mui/icons-material/People';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import DashboardIcon from '@mui/icons-material/Dashboard';

const NAV_ITEMS = [
  { label: 'Dashboard',       path: '/dashboard/Overview',       icon: <DashboardIcon />,    color: '#079a22' },
  { label: 'LLM Models',       path: '/dashboard/models/llm',       icon: <SmartToyIcon />,    color: '#00e5ff' },
  { label: 'Embedding Models', path: '/dashboard/models/embedding', icon: <MemoryIcon />,      color: '#ff00e5' },
  { label: 'Vector DBs',       path: '/dashboard/vector-dbs',       icon: <StorageIcon />,     color: '#00ff88' },
  { label: 'Users',            path: '/dashboard/users',            icon: <PeopleIcon />,      color: '#ffaa00' },
  { label: 'Projects',         path: '/dashboard/projects',         icon: <FolderSpecialIcon />, color: '#00e5ff' },
];

const AppSidebar = ({
  isMobile,
  collapsed,
  mobileOpen,
  onMobileClose,
  width,
  collapsedWidth,
  navbarHeight,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const drawerWidth = collapsed ? collapsedWidth : width;

  const content = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', pt: 1 }}>
      {/* Section label */}
      {/* {!collapsed && (
        <Typography
          variant="overline"
          sx={{
            px: 2.5,
            pt: 1,
            pb: 0.5,
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: 1.5,
            fontSize: '0.7rem',
          }}
        >
          Navigation
        </Typography>
      )} */}

      <List sx={{ px: 1, pt: 0.5, flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const selected =
            location.pathname === item.path ||
            location.pathname.startsWith(item.path + '/');

          const button = (
            <ListItemButton
              onClick={() => {
                navigate(item.path);
                if (isMobile) onMobileClose();
              }}
              selected={selected}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                minHeight: 46,
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1.5 : 2,
                color: selected ? item.color : 'rgba(255,255,255,0.72)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: `${item.color}14`, // ~8% alpha
                  color: item.color,
                  '& .MuiListItemIcon-root': { color: item.color },
                },
                '&.Mui-selected': {
                  background: `linear-gradient(90deg, ${item.color}26, ${item.color}0d)`,
                  borderLeft: `3px solid ${item.color}`,
                  '& .MuiListItemIcon-root': { color: item.color },
                  '&:hover': {
                    background: `linear-gradient(90deg, ${item.color}33, ${item.color}14)`,
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 40,
                  justifyContent: 'center',
                  color: 'inherit',
                  transition: 'color 0.2s',
                }}
              >
                {item.icon}
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.9rem',
                    fontWeight: selected ? 600 : 500,
                    noWrap: true,
                  }}
                />
              )}
            </ListItemButton>
          );

          return (
            <ListItem key={item.path} disablePadding>
              {collapsed ? (
                <Tooltip title={item.label} placement="right" arrow>
                  {button}
                </Tooltip>
              ) : (
                button
              )}
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 1.5 }} />
      {!collapsed && (
        <Box sx={{ p: 2 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.35)' }}>
            v1.0.0 · RAG Studio
          </Typography>
        </Box>
      )}
    </Box>
  );

  // ---------- Mobile: temporary drawer ----------
  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width,
            boxSizing: 'border-box',
            background: 'rgba(10,10,15,0.98)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(0,229,255,0.2)',
          },
        }}
      >
        {content}
      </Drawer>
    );
  }

  // ---------- Desktop: permanent, width-collapsible ----------
  return (
    <Drawer
      variant="permanent"
      open
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        transition: (t) =>
          t.transitions.create('width', {
            easing: t.transitions.easing.sharp,
            duration: t.transitions.duration.enteringScreen,
          }),
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          top: navbarHeight,
          height: `calc(100% - ${navbarHeight}px)`,
          background: 'rgba(10,10,15,0.95)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(0,229,255,0.2)',
          overflowX: 'hidden',
          transition: (t) =>
            t.transitions.create('width', {
              easing: t.transitions.easing.sharp,
              duration: t.transitions.duration.enteringScreen,
            }),
        },
      }}
    >
      {content}
    </Drawer>
  );
};

export default AppSidebar;