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
  Chip,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import MemoryIcon from '@mui/icons-material/Memory';
import StorageIcon from '@mui/icons-material/Storage';
import PeopleIcon from '@mui/icons-material/People';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';

const NAV_ITEMS = [
  { label: 'Dashboard',        path: '/dashboard/Overview',       icon: <DashboardIcon />,      color: '#079a22' },
  { label: 'LLM Models',       path: '/dashboard/models/llm',     icon: <SmartToyIcon />,       color: '#00e5ff' },
  { label: 'Embedding Models', path: '/dashboard/models/embedding', icon: <MemoryIcon />,       color: '#ff00e5' },
  { label: 'Vector DBs',       path: '/dashboard/vector-dbs',     icon: <StorageIcon />,        color: '#00ff88' },
  { label: 'Users',            path: '/dashboard/users',          icon: <PeopleIcon />,         color: '#ffaa00' },
  { label: 'Projects',         path: '/dashboard/projects',       icon: <FolderSpecialIcon />,  color: '#00e5ff' },
];

// Shared glass surface for the drawer paper
const glassPaperSx = {
  background: 'linear-gradient(180deg, rgba(12,16,24,0.62) 0%, rgba(8,12,18,0.72) 100%)',
  backdropFilter: 'blur(26px) saturate(160%)',
  WebkitBackdropFilter: 'blur(26px) saturate(160%)',
  borderRight: '1px solid rgba(0,229,255,0.22)',
  // top light-catching edge + inner highlight
  boxShadow:
    'inset 0 1px 0 rgba(255,255,255,0.08), inset -1px 0 0 rgba(0,229,255,0.08), 8px 0 40px rgba(0,0,0,0.45)',
  // subtle noise-free radial sheen
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    background:
      'radial-gradient(120% 60% at 0% 0%, rgba(0,229,255,0.10), transparent 60%), radial-gradient(120% 60% at 100% 100%, rgba(255,0,229,0.08), transparent 60%)',
  },
};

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
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        pt: 1,
        position: 'relative',
        zIndex: 1, // sit above the paper's ::before sheen
      }}
    >
      {/* Brand header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: collapsed ? 1.5 : 2.5,
          py: 1.5,
          mb: 1,
          justifyContent: collapsed ? 'center' : 'flex-start',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'linear-gradient(180deg, rgba(0,229,255,0.06), transparent)',
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(135deg, #00e5ff, #ff00e5)',
            boxShadow: '0 0 18px rgba(0,229,255,0.45)',
            color: '#0a141e',
            flexShrink: 0,
          }}
        >
          <AutoAwesomeRoundedIcon fontSize="small" />
        </Box>
        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              noWrap
              sx={{ color: '#e0f7fa', fontWeight: 700, letterSpacing: 0.5, lineHeight: 1.2 }}
            >
              RAG Studio
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
              Navigation
            </Typography>
          </Box>
        )}
      </Box>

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
                position: 'relative',
                borderRadius: 2.5,
                mb: 0.75,
                minHeight: 48,
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1.5 : 2,
                color: selected ? item.color : 'rgba(255,255,255,0.72)',
                // frosted row surface
                background: 'rgba(255,255,255,0.035)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.06)',
                transition: 'all 0.22s ease',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 8,
                  bottom: 8,
                  width: 3,
                  borderRadius: 3,
                  background: item.color,
                  opacity: selected ? 1 : 0,
                  boxShadow: `0 0 12px ${item.color}`,
                  transition: 'opacity 0.22s ease',
                },
                '&:hover': {
                  background: `${item.color}1f`,
                  borderColor: `${item.color}55`,
                  color: item.color,
                  transform: 'translateX(2px)',
                  '& .MuiListItemIcon-root': { color: item.color },
                },
                '&.Mui-selected': {
                  background: `linear-gradient(90deg, ${item.color}30, ${item.color}12)`,
                  borderColor: `${item.color}66`,
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  '& .MuiListItemIcon-root': { color: item.color },
                  '& .nav-icon-chip': {
                    background: `${item.color}26`,
                    boxShadow: `0 0 14px ${item.color}55`,
                  },
                  '&:hover': {
                    background: `linear-gradient(90deg, ${item.color}3d, ${item.color}1a)`,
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
                <Box
                  className="nav-icon-chip"
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: 1.5,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.22s ease',
                  }}
                >
                  {React.cloneElement(item.icon, { sx: { fontSize: 20 } })}
                </Box>
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.9rem',
                    fontWeight: selected ? 600 : 500,
                    noWrap: true,
                    letterSpacing: 0.2,
                  }}
                />
              )}
              {!collapsed && selected && (
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: item.color,
                    boxShadow: `0 0 8px ${item.color}`,
                    flexShrink: 0,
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

      {/* Footer */}
      <Box
        sx={{
          p: collapsed ? 1.5 : 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          gap: 1,
          background: 'linear-gradient(0deg, rgba(0,229,255,0.05), transparent)',
        }}
      >
        {collapsed ? (
          <Tooltip title="v1.0.0 · RAG Studio" placement="right" arrow>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#69f0ae',
                boxShadow: '0 0 8px #69f0ae',
              }}
            />
          </Tooltip>
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: '#69f0ae',
                  boxShadow: '0 0 8px #69f0ae',
                }}
              />
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)' }}>
                v1.0.0 · RAG Studio
              </Typography>
            </Box>
            <Chip
              label="Online"
              size="small"
              sx={{
                height: 20,
                fontSize: '0.62rem',
                fontWeight: 600,
                background: 'rgba(105,240,174,0.14)',
                color: '#69f0ae',
                border: '1px solid rgba(105,240,174,0.35)',
                backdropFilter: 'blur(6px)',
              }}
            />
          </>
        )}
      </Box>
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
            ...glassPaperSx,
            borderRight: '1px solid rgba(0,229,255,0.25)',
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
          ...glassPaperSx,
          width: drawerWidth,
          boxSizing: 'border-box',
          top: navbarHeight,
          height: `calc(100% - ${navbarHeight}px)`,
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