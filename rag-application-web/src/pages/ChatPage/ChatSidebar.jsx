// components/Sidebar.jsx
import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Collapse,
} from '@mui/material';
import {
  Add as AddIcon,
  ExpandLess,
  ExpandMore,
  Chat as ChatIcon,
  Delete as DeleteIcon,
  SmartToy as AgentIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';

const agents = [
  { id: 'general', name: 'General Assistant', color: '#00e5ff' },
  { id: 'research', name: 'Research Agent', color: '#ff00e5' },
  { id: 'code', name: 'Code Assistant', color: '#00ff88' },
  { id: 'legal', name: 'Legal Advisor', color: '#ffaa00' },
];

const ChatSidebar = ({ selectedAgent, setSelectedAgent, selectedChat, setSelectedChat, onClose }) => {
  const [expandedDates, setExpandedDates] = useState({
    Today: true,
    Yesterday: true,
    'Previous 7 Days': false,
    Older: false,
  });

  // Mock chat history - in real app, this would come from backend
  const chatHistory = {
    Today: [
      { id: '1', title: 'Project requirements discussion', agent: 'general', time: '2:30 PM' },
      { id: '2', title: 'API integration questions', agent: 'code', time: '11:45 AM' },
    ],
    Yesterday: [
      { id: '3', title: 'Document analysis help', agent: 'research', time: '4:20 PM' },
      { id: '4', title: 'Contract review', agent: 'legal', time: '10:15 AM' },
    ],
    'Previous 7 Days': [
      { id: '5', title: 'Database schema design', agent: 'code', time: 'Mon' },
      { id: '6', title: 'Market research summary', agent: 'research', time: 'Sun' },
    ],
    Older: [
      { id: '7', title: 'Initial project setup', agent: 'general', time: 'Last week' },
    ],
  };

  const toggleDate = (date) => {
    setExpandedDates((prev) => ({ ...prev, [date]: !prev[date] }));
  };

  const handleNewChat = () => {
    setSelectedChat(null);
  };

  const handleSelectChat = (chat) => {
    setSelectedChat(chat);
    onClose?.();
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
        overflow: 'hidden', // outer never scrolls
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <IconButton onClick={() => window.history.back()} sx={{ color: '#00e5ff' }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography
          variant="h6"
          sx={{
            background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 700,
            mb: 2,
          }}
        >
          RAG Assistant
        </Typography>

        {/* New Chat Button */}
        <Button
          fullWidth
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleNewChat}
          sx={{
            background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
            boxShadow: '0 0 20px rgba(0, 229, 255, 0.5)',
            color: '#000',
            fontWeight: 600,
            '&:hover': {
              boxShadow: '0 0 30px rgba(0, 229, 255, 0.8)',
              background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
            },
          }}
        >
          New Chat
        </Button>
      </Box>

      {/* Agent Selector */}
      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
        <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Select Agent</InputLabel>
        <Select
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          label="Select Agent"
          sx={{
            background: 'rgba(255,255,255,0.05)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'rgba(0, 229, 255, 0.3)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: 'rgba(0, 229, 255, 0.5)',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#00e5ff',
            },
          }}
        >
          {agents.map((agent) => (
            <MenuItem key={agent.id} value={agent.id}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: agent.color,
                    boxShadow: `0 0 8px ${agent.color}`,
                  }}
                />
                {agent.name}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 2 }} />

      {/* Chat History — the ONLY scroll area */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0, // critical: lets flex child shrink and scroll
          overflowY: 'auto',
          overflowX: 'hidden',
          pr: 0.5,
          // Firefox
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(0,229,255,0.35) transparent',
          // WebKit
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(0,229,255,0.25)',
            borderRadius: 4,
            border: '2px solid transparent',
            backgroundClip: 'content-box',
            transition: 'background 0.2s',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'rgba(0,229,255,0.55)',
            backgroundClip: 'content-box',
          },
        }}
      >
        {Object.entries(chatHistory).map(([date, chats]) => (
          <Box key={date} sx={{ mb: 1 }}>
            <ListItemButton
              onClick={() => toggleDate(date)}
              sx={{
                borderRadius: 1,
                '&:hover': { background: 'rgba(255,255,255,0.05)' },
              }}
            >
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', flex: 1 }}>
                {date}
              </Typography>
              {expandedDates[date] ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            </ListItemButton>
            <Collapse in={expandedDates[date]} timeout="auto" unmountOnExit>
              <List dense>
                {chats.map((chat) => (
                  <ListItem
                    key={chat.id}
                    disablePadding
                    secondaryAction={
                      <IconButton edge="end" size="small" sx={{ opacity: 0.5, '&:hover': { opacity: 1 } }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    }
                  >
                    <ListItemButton
                      selected={selectedChat?.id === chat.id}
                      onClick={() => handleSelectChat(chat)}
                      sx={{
                        borderRadius: 1,
                        mx: 1,
                        '&:hover': { background: 'rgba(0, 229, 255, 0.1)' },
                        '&.Mui-selected': {
                          background: 'rgba(0, 229, 255, 0.15)',
                          borderLeft: '2px solid #00e5ff',
                        },
                      }}
                    >
                      <ChatIcon fontSize="small" sx={{ mr: 1, color: 'rgba(255,255,255,0.5)' }} />
                      <ListItemText
                        primary={chat.title}
                        primaryTypographyProps={{
                          variant: 'body2',
                          noWrap: true,
                          sx: { fontSize: '0.8rem' },
                        }}
                        secondary={chat.time}
                        secondaryTypographyProps={{
                          variant: 'caption',
                          sx: { color: 'rgba(255,255,255,0.4)' },
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Collapse>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ChatSidebar;