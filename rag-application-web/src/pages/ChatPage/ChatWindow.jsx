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
  Popover,
  Slider,
  Switch,
  Stack,
  FormControlLabel,
  Divider,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  AttachFile as AttachIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';

import { DocumentService } from '../../services/DocumentService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';





const ChatWindow = ({
  selectedAgent,
  selectedChat,
  onToggleConfig,
  onToggleSidebar,
  isMobile,
  projectId,
  agentId,
}) => {



  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content:
        "Hello! I'm your AI assistant. I can help you analyze documents and answer questions based on your uploaded files. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  // ... inside your component:
  const [configAnchorEl, setConfigAnchorEl] = useState(null);
  const [advancedRag, setAdvancedRag] = useState(false);
  const [kValue, setKValue] = useState(5);

  const handleConfigOpen = (e) => setConfigAnchorEl(e.currentTarget);
  const handleConfigClose = () => setConfigAnchorEl(null);
  const configOpen = Boolean(configAnchorEl);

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
          content:
            "Hello! I'm your AI assistant. I can help you analyze documents and answer questions based on your uploaded files. How can I assist you today?",
          timestamp: new Date(),
        },
      ]);
    }
  }, [selectedChat]);


  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const query = input.trim();
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      // 1. Resolve numeric agent id FIRST
      const resolvedAgentId =
        typeof agentId === 'number'
          ? agentId
          : Number(agentId) || AGENT_ID_MAP[selectedAgent] || 1;

      // 2. Build payload AFTER resolvedAgentId & query exist
      const payload = {
        agent_id: resolvedAgentId,
        query: query,
        k: kValue,
        advanced_retrieval: advancedRag
      };

      let data;

      // 3. Call the service
      await DocumentService.generateAnswer(payload).then((res) => {
        data = res?.data;
      });

      // 4. Build assistant message from response
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.answer || 'No answer returned.',
        timestamp: new Date(),
        sources: Array.isArray(data.sources)
          ? data.sources.map(
            (s, idx) =>
              s?.metadata?.filename ||
              s?.metadata?.source ||
              s?.metadata?.title ||
              `source ${idx + 1}`
          )
          : [],
        rawSources: data.sources || [],
        fileId: data.file_id,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('RAG query failed:', err);
      setError(err.message || 'Something went wrong. Please try again.');
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: `⚠️ Sorry, I couldn't reach the knowledge base. ${err.message || ''}`.trim(),
          timestamp: new Date(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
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
      {/* <Paper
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
              {agentNames[selectedAgent] || selectedAgent}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onToggleConfig} sx={{ display: { lg: 'none' } }}>
          <SettingsIcon />
        </IconButton>
      </Paper> */}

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
              {agentNames[selectedAgent] || selectedAgent}
            </Typography>
          </Box>
        </Box>

        {/* Config (RAG) button */}
        <IconButton
          onClick={handleConfigOpen}
          aria-label="RAG settings"
          sx={{
            color: configOpen ? '#00e5ff' : 'inherit',
            border: '1px solid',
            borderColor: configOpen ? 'rgba(0,229,255,0.5)' : 'transparent',
            borderRadius: 2,
          }}
        >
          <TuneIcon fontSize="small" />
        </IconButton>

        <Popover
          open={configOpen}
          anchorEl={configAnchorEl}
          onClose={handleConfigClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                p: 2,
                minWidth: 260,
                background: 'rgba(20, 20, 30, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(0, 229, 255, 0.25)',
                borderRadius: 2,
                color: 'white',
              },
            },
          }}
        >
          <Typography
            variant="overline"
            sx={{ color: 'rgba(0,229,255,0.8)', letterSpacing: 1.2 }}
          >
            Retrieval Settings
          </Typography>

          <Stack spacing={1.5} sx={{ mt: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={advancedRag}
                  onChange={(e) => setAdvancedRag(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#00e5ff' },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#00e5ff',
                    },
                  }}
                />
              }
              label={
                <Typography variant="body2" sx={{ fontSize: 13 }}>
                  Advanced RAG
                </Typography>
              }
              sx={{ mx: 0 }}
            />

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

            <Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 0.5,
                }}
              >
                <Typography variant="body2" sx={{ fontSize: 13 }}>
                  Top-K Results
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    px: 1,
                    py: 0.25,
                    borderRadius: 1,
                    background: 'rgba(0,229,255,0.15)',
                    color: '#00e5ff',
                    fontWeight: 600,
                    minWidth: 24,
                    textAlign: 'center',
                  }}
                >
                  {kValue}
                </Typography>
              </Box>
              <Slider
                size="small"
                value={kValue}
                onChange={(_, v) => setKValue(v)}
                min={1}
                max={20}
                step={1}
                marks={[
                  { value: 1, label: '1' },
                  { value: 10, label: '10' },
                  { value: 20, label: '20' },
                ]}
                sx={{
                  color: '#00e5ff',
                  '& .MuiSlider-markLabel': {
                    fontSize: 10,
                    color: 'rgba(255,255,255,0.5)',
                  },
                }}
              />
            </Box>
          </Stack>
        </Popover>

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
                  background: message.isError
                    ? 'linear-gradient(45deg, #ff5555, #ff0088)'
                    : 'linear-gradient(45deg, #00e5ff, #0088ff)',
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
                    : message.isError
                      ? 'rgba(255, 85, 85, 0.5)'
                      : 'rgba(0, 229, 255, 0.3)',
                borderRadius:
                  message.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              }}
            >
              {/* <Typography
                variant="body2"
                component="div"
                sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
              >
                {message.content}
              </Typography> */}

              {message.role === 'assistant' && !message.isError ? (
                <Box
                  sx={{
                    fontSize: '0.875rem',
                    lineHeight: 1.6,
                    color: 'rgba(255,255,255,0.9)',
                    wordBreak: 'break-word',
                    // Markdown element styling
                    '& p': { m: 0, mb: 1 },
                    '& p:last-of-type': { mb: 0 },
                    '& ul, & ol': { mt: 0.5, mb: 1, pl: 2.5 },
                    '& li': { mb: 0.5 },
                    '& li > p': { mb: 0 },
                    '& strong': { color: '#00e5ff', fontWeight: 600 },
                    '& em': { color: 'rgba(255,255,255,0.8)' },
                    '& code': {
                      background: 'rgba(0, 229, 255, 0.12)',
                      border: '1px solid rgba(0, 229, 255, 0.25)',
                      borderRadius: '4px',
                      px: 0.5,
                      py: 0.25,
                      fontFamily: 'monospace',
                      fontSize: '0.8rem',
                    },
                    '& pre': {
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(0, 229, 255, 0.2)',
                      borderRadius: 2,
                      p: 1.5,
                      overflowX: 'auto',
                      mb: 1,
                      '& code': { background: 'none', border: 'none', p: 0 },
                    },
                    '& blockquote': {
                      borderLeft: '3px solid rgba(0, 229, 255, 0.4)',
                      pl: 1.5,
                      my: 1,
                      color: 'rgba(255,255,255,0.7)',
                    },
                    '& h1, & h2, & h3, & h4': {
                      mt: 1.5,
                      mb: 0.75,
                      fontWeight: 600,
                      '&:first-of-type': { mt: 0 },
                    },
                    '& h1': { fontSize: '1.15rem' },
                    '& h2': { fontSize: '1.05rem' },
                    '& h3': { fontSize: '1rem' },
                    '& a': { color: '#00e5ff' },
                    '& hr': { border: 'none', borderTop: '1px solid rgba(255,255,255,0.15)', my: 1.5 },
                    '& table': { borderCollapse: 'collapse', width: '100%', my: 1, fontSize: '0.8rem' },
                    '& th, & td': {
                      border: '1px solid rgba(0, 229, 255, 0.2)',
                      p: 0.75,
                      textAlign: 'left',
                    },
                    '& th': { background: 'rgba(0, 229, 255, 0.1)', fontWeight: 600 },
                  }}
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      // Open links in a new tab
                      a: ({ node, ...props }) => (
                        <a {...props} target="_blank" rel="noopener noreferrer" />
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </Box>
              ) : (
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {message.content}
                </Typography>
              )}

              {message.sources && message.sources.length > 0 && (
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
                Searching documents...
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