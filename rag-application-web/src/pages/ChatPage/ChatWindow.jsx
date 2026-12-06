// components/ChatWindow.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Typography,
  Paper,
  Avatar,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  AttachFile as AttachIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';

const ChatWindow = ({ selectedAgent, selectedChat, onToggleConfig, onToggleSidebar, isMobile }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hello! I'm your AI assistant. I can help you analyze documents and answer questions based on your uploaded files. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Reset messages when chat changes
    if (selectedChat) {
      setMessages([
        {
          id: Date.now(),
          role: 'assistant',
          content: `Continuing conversation: "${selectedChat.title}". How can I help you?`,
          timestamp: new Date(),
        },
      ]);
    } else {
      setMessages([
        {
          id: 1,
          role: 'assistant',
          content: "Hello! I'm your AI assistant. I can help you analyze documents and answer questions based on your uploaded files. How can I assist you today?",
          timestamp: new Date(),
        },
      ]);
    }
  }, [selectedChat]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate API call - replace with actual RAG backend call
    setTimeout(() => {
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Based on the documents uploaded for the ${selectedAgent} agent, here's what I found regarding your question: "${userMessage.content}"\n\nThis is a simulated response. Connect your RAG backend here to get real answers based on your documents.`,
        timestamp: new Date(),
        sources: ['document1.pdf', 'document2.pdf'],
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const agentNames = {
    general: 'General Assistant',
    research: 'Research Agent',
    code: 'Code Assistant',
    legal: 'Legal Advisor',
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          background: 'rgba(20, 20, 30, 0.8)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
        }}
      >
        <IconButton onClick={onToggleSidebar} sx={{ display: { md: 'none' } }}>
          <MenuIcon />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
            }}
          >
            <BotIcon fontSize="small" />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {selectedChat ? selectedChat.title : 'New Conversation'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              {agentNames[selectedAgent]}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onToggleConfig} sx={{ display: { lg: 'none' } }}>
          <SettingsIcon />
        </IconButton>
      </Paper>

      {/* Messages Area */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {messages.map((message) => (
          <Box
            key={message.id}
            sx={{
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
              gap: 1,
            }}
          >
            {message.role === 'assistant' && (
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
                  boxShadow: '0 0 15px rgba(0, 229, 255, 0.4)',
                }}
              >
                <BotIcon fontSize="small" />
              </Avatar>
            )}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                maxWidth: '75%',
                background:
                  message.role === 'user'
                    ? 'linear-gradient(135deg, rgba(255, 0, 229, 0.2), rgba(255, 0, 229, 0.1))'
                    : 'rgba(20, 20, 30, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid',
                borderColor:
                  message.role === 'user'
                    ? 'rgba(255, 0, 229, 0.3)'
                    : 'rgba(0, 229, 255, 0.3)',
                borderRadius: message.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              }}
            >
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {message.content}
              </Typography>
              {message.sources && (
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {message.sources.map((source, idx) => (
                    <Chip
                      key={idx}
                      label={source}
                      size="small"
                      sx={{
                        background: 'rgba(0, 229, 255, 0.1)',
                        border: '1px solid rgba(0, 229, 255, 0.3)',
                        fontSize: '0.7rem',
                      }}
                    />
                  ))}
                </Box>
              )}
            </Paper>
            {message.role === 'user' && (
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  background: 'linear-gradient(45deg, #ff00e5, #ff0088)',
                  boxShadow: '0 0 15px rgba(255, 0, 229, 0.4)',
                }}
              >
                <PersonIcon fontSize="small" />
              </Avatar>
            )}
          </Box>
        ))}
        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
              }}
            >
              <BotIcon fontSize="small" />
            </Avatar>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                background: 'rgba(20, 20, 30, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(0, 229, 255, 0.3)',
                borderRadius: '20px 20px 20px 4px',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <CircularProgress size={16} sx={{ color: '#00e5ff' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                Thinking...
              </Typography>
            </Paper>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input Area */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          background: 'rgba(20, 20, 30, 0.9)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(0, 229, 255, 0.2)',
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            inputRef={inputRef}
            fullWidth
            multiline
            maxRows={4}
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 3,
                '& fieldset': {
                  borderColor: 'rgba(0, 229, 255, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 229, 255, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00e5ff',
                  boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)',
                },
              },
            }}
          />
          <IconButton
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            sx={{
              background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
              boxShadow: '0 0 20px rgba(0, 229, 255, 0.5)',
              color: '#000',
              '&:hover': {
                boxShadow: '0 0 30px rgba(0, 229, 255, 0.8)',
              },
              '&.Mui-disabled': {
                background: 'rgba(255,255,255,0.1)',
                boxShadow: 'none',
                color: 'rgba(255,255,255,0.3)',
              },
            }}
          >
            {isLoading ? <CircularProgress size={24} sx={{ color: '#000' }} /> : <SendIcon />}
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatWindow;
