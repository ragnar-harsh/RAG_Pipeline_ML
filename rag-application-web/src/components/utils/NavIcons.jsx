// src/utils/navIcons.jsx
import DashboardIcon from '@mui/icons-material/Dashboard';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import MemoryIcon from '@mui/icons-material/Memory';
import StorageIcon from '@mui/icons-material/Storage';
import PeopleIcon from '@mui/icons-material/People';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';

export const NAV_ICON_MAP = {
  dashboard:      <DashboardIcon />,
  smartToy:       <SmartToyIcon />,
  memory:         <MemoryIcon />,
  storage:        <StorageIcon />,
  people:         <PeopleIcon />,
  folderSpecial:  <FolderSpecialIcon />,
};

export const getNavIcon = (iconKey) => NAV_ICON_MAP[iconKey] ?? null;