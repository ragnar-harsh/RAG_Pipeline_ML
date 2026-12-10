// components/ChatWindow.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box, TextField, IconButton, Typography, Paper, Avatar, Chip,
  CircularProgress, Tooltip, Snackbar, Alert, Divider, Menu, MenuItem,
} from '@mui/material';
import {
  Send as SendIcon, SmartToy as BotIcon, Person as PersonIcon,
  Settings as SettingsIcon, Menu as MenuIcon,
  ContentCopy as CopyIcon, Refresh as RegenerateIcon,
  Share as ShareIcon, Bolt as UsageIcon, Check as CheckIcon,
} from '@mui/icons-material';
import { DocumentService } from '../../services/DocumentService';
import ReactMarkdown from 'react-markdown';



import {
  Popover,
  Slider,
  Switch,
  Stack,
  FormControlLabel,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';


import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { consumeSSE } from '../../components/utils/sse';

const AGENT_ID_MAP = {}; // fill if you use named agents

const WELCOME = {
  role: 'assistant',
  content:
    "Hello! I'm your AI assistant. I can help you analyze documents and answer questions based on your uploaded files. How can I assist you today?",
};

/** Try to decode a token frame. Returns { ok, delta } */
/** Try to decode a token frame without ever discarding content. */
function decodeTokenFrame(data) {
  // 1. Empty frame — nothing to do
  if (data == null || data === '') return { ok: true, delta: '' };

  // 2. OpenAI-style sentinel
  if (data === '[DONE]') return { ok: true, delta: '', done: true };

  // 3. Try strict JSON first (the happy path)
  try {
    const parsed = JSON.parse(data);
    if (typeof parsed === 'string') return { ok: true, delta: parsed };
    if (parsed && typeof parsed.delta === 'string') return { ok: true, delta: parsed.delta };
    if (parsed && typeof parsed.content === 'string') return { ok: true, delta: parsed.content };
    if (parsed && typeof parsed.text === 'string') return { ok: true, delta: parsed.text };
    return { ok: true, delta: '' };
  } catch {
    /* fall through to recovery */
  }

  // 4. Recover: the frame looked like JSON but a raw newline broke it.
  //    Pull out the value of the first "delta" / "content" / "text" key,
  //    then unescape the common JSON escapes. This preserves \n, tabs, quotes.
  const m = data.match(/"(?:delta|content|text)"\s*:\s*"([\s\S]*)"\s*\}?\s*$/);
  if (m) {
    const raw = m[1];
    const unescaped = raw
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\r/g, '\r')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
    return { ok: true, delta: unescaped };
  }

  // 5. Not JSON at all — treat as raw text token (no leading "data:" here,
  //    consumeSSE already stripped it)
  return { ok: true, delta: data };
}

const ChatWindowStream = ({
  selectedAgent, selectedChat, onToggleConfig, onToggleSidebar,
  isMobile, projectId, agentId,
}) => {
  const [messages, setMessages] = useState([{ id: 1, role: 'assistant', content: WELCOME.content, timestamp: new Date() }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [shareAnchor, setShareAnchor] = useState(null);
  const [shareMsgId, setShareMsgId] = useState(null);
  const [snack, setSnack] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);




  // ... inside your component:
  const [configAnchorEl, setConfigAnchorEl] = useState(null);
  const [advancedRag, setAdvancedRag] = useState(false);
  const [kValue, setKValue] = useState(5);

  const handleConfigOpen = (e) => setConfigAnchorEl(e.currentTarget);
  const handleConfigClose = () => setConfigAnchorEl(null);
  const configOpen = Boolean(configAnchorEl);


  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages]);

  // Reset on chat change + cancel any in-flight stream
  useEffect(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    if (selectedChat) {
      setMessages([{
        id: Date.now(), role: 'assistant',
        content: `Continuing conversation: "${selectedChat.title}". How can I help you?`,
        timestamp: new Date(),
      }]);
    } else {
      setMessages([{ id: 1, role: 'assistant', content: WELCOME.content, timestamp: new Date() }]);
    }
  }, [selectedChat]);

  // Cancel stream on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  const runStream = useCallback(async ({ query, assistantId, priorMessages }) => {
    setIsLoading(true);
    setError(null);
    const abortController = new AbortController();
    abortRef.current = abortController;

    try {
      const resolvedAgentId =
        typeof agentId === 'number' ? agentId : Number(agentId) || AGENT_ID_MAP?.[selectedAgent] || 1;

      const payload = { agent_id: resolvedAgentId, query, k: kValue, advanced_retrieval: advancedRag };
      const response = await DocumentService.generateAnswerStream(payload, { signal: abortController.signal });

      let accumulated = '';
      let usage = null;

      await consumeSSE(
        response.body,
        (event, data) => {
          switch (event) {
            case 'sources': {
              try {
                const sources = JSON.parse(data);
                setMessages((prev) => prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, sources: sources.map((s, i) => `Doc ${i + 1}${s.metadata?.page ? ` · p.${s.metadata.page}` : ''}`) }
                    : m
                ));
              } catch (e) { console.warn('Malformed sources frame:', data); }
              break;
            }
            case 'token': {
              const { ok, delta, done } = decodeTokenFrame(data);
              if (!ok || done) break;
              if (delta) {
                accumulated += delta;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
                );
              }
              break;
            }
            case 'usage':
            case 'done': {
              // Expect: {"prompt_tokens":..,"completion_tokens":..,"total_tokens":..,"cost_usd":..}
              try { usage = JSON.parse(data); } catch { /* ignore */ }
              break;
            }
            case 'error': {
              let message = 'Streaming error';
              try { message = JSON.parse(data).error ?? message; } catch { }
              throw new Error(message);
            }
            default: break;
          }
        },
        (err) => { throw err; },
        abortController.signal
      );

      if (!accumulated) {
        setMessages((prev) => prev.map((m) =>
          m.id === assistantId ? { ...m, content: '⚠️ No response received.', isError: true } : m
        ));
      } else if (usage) {
        setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, usage } : m));
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Streaming failed:', err);
      setError(err.message || 'Streaming failed');
      setMessages((prev) => prev.map((m) =>
        m.id === assistantId ? { ...m, content: `⚠️ ${err.message}`, isError: true } : m
      ));
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }, [agentId, selectedAgent]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const query = input.trim();
    const userMessage = { id: Date.now(), role: 'user', content: query, timestamp: new Date() };
    const assistantId = Date.now() + 1;
    const assistantMessage = { id: assistantId, role: 'assistant', content: '', sources: [], timestamp: new Date() };

    const prior = messages;
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput('');
    await runStream({ query, assistantId, priorMessages: prior });
  };

  const handleRegenerate = async (assistantMsgId) => {
    if (isLoading) return;
    // Find the user message immediately preceding this assistant message
    const idx = messages.findIndex((m) => m.id === assistantMsgId);
    if (idx < 1) return;
    let userIdx = idx - 1;
    while (userIdx >= 0 && messages[userIdx].role !== 'user') userIdx--;
    if (userIdx < 0) return;

    const query = messages[userIdx].content;
    const newAssistantId = Date.now();
    // Replace the old assistant message in-place with a fresh blank one
    setMessages((prev) => prev.map((m) =>
      m.id === assistantMsgId
        ? { ...m, id: newAssistantId, content: '', sources: [], usage: null, isError: false, timestamp: new Date() }
        : m
    ));
    await runStream({ query, assistantId: newAssistantId, priorMessages: messages.slice(0, userIdx) });
  };

  const handleCopy = async (message) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      setSnack({ severity: 'success', text: 'Copied to clipboard' });
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setSnack({ severity: 'error', text: 'Copy failed' });
    }
  };

  const handleShare = async (message) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?msg=${message.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'AI Assistant response', text: message.content, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${message.content}\n\n— ${shareUrl}`);
        setSnack({ severity: 'success', text: 'Share link copied' });
      }
    } catch (e) {
      if (e.name !== 'AbortError') setSnack({ severity: 'error', text: 'Share failed' });
    }
    setShareAnchor(null);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const agentNames = {
    general: 'General Assistant', research: 'Research Agent',
    code: 'Code Assistant', legal: 'Legal Advisor',
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Header */}
      {/* <Paper elevation={0} sx={{
        p: 2, display: 'flex', alignItems: 'center', gap: 2,
        background: 'rgba(20, 20, 30, 0.8)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0, 229, 255, 0.2)',
      }}>
        <IconButton onClick={onToggleSidebar} sx={{ display: { md: 'none' } }}><MenuIcon /></IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          <Avatar sx={{ width: 32, height: 32, background: 'linear-gradient(45deg, #00e5ff, #ff00e5)' }}>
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
        <IconButton onClick={onToggleConfig} sx={{ display: { lg: 'none' } }}><SettingsIcon /></IconButton>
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

      {/* Messages */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {messages.map((message) => (
          <Box key={message.id} sx={{
            display: 'flex', justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start', gap: 1,
          }}>
            {message.role === 'assistant' && (
              <Avatar sx={{
                width: 32, height: 32,
                background: message.isError
                  ? 'linear-gradient(45deg, #ff5555, #ff0088)'
                  : 'linear-gradient(45deg, #00e5ff, #0088ff)',
                boxShadow: '0 0 15px rgba(0, 229, 255, 0.4)',
              }}><BotIcon fontSize="small" /></Avatar>
            )}

            <Box sx={{ maxWidth: '75%', display: 'flex', flexDirection: 'column', alignItems: message.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <Paper elevation={0} sx={{
                p: 2, width: '100%',
                background: message.role === 'user'
                  ? 'linear-gradient(135deg, rgba(255, 0, 229, 0.2), rgba(255, 0, 229, 0.1))'
                  : 'rgba(20, 20, 30, 0.8)',
                backdropFilter: 'blur(10px)', border: '1px solid',
                borderColor: message.role === 'user'
                  ? 'rgba(255, 0, 229, 0.3)'
                  : message.isError ? 'rgba(255, 85, 85, 0.5)' : 'rgba(0, 229, 255, 0.3)',
                borderRadius: message.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              }}>
                {message.role === 'assistant' && !message.isError ? (
                  <Box sx={{
                    fontSize: '0.875rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.9)', wordBreak: 'break-word',
                    '& p': { m: 0, mb: 1 }, '& p:last-of-type': { mb: 0 },
                    '& ul, & ol': { mt: 0.5, mb: 1, pl: 2.5 }, '& li': { mb: 0.5 }, '& li > p': { mb: 0 },
                    '& strong': { color: '#00e5ff', fontWeight: 600 }, '& em': { color: 'rgba(255,255,255,0.8)' },
                    '& code': {
                      background: 'rgba(0, 229, 255, 0.12)', border: '1px solid rgba(0, 229, 255, 0.25)',
                      borderRadius: '4px', px: 0.5, py: 0.25, fontFamily: 'monospace', fontSize: '0.8rem',
                    },
                    '& pre': {
                      position: 'relative', background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: 2, p: 1.5,
                      overflowX: 'auto', mb: 1, '& code': { background: 'none', border: 'none', p: 0 },
                    },
                    '& blockquote': {
                      borderLeft: '3px solid rgba(0, 229, 255, 0.4)', pl: 1.5, my: 1, color: 'rgba(255,255,255,0.7)',
                    },
                    '& h1, & h2, & h3, & h4': { mt: 1.5, mb: 0.75, fontWeight: 600, '&:first-of-type': { mt: 0 } },
                    '& h1': { fontSize: '1.15rem' }, '& h2': { fontSize: '1.05rem' }, '& h3': { fontSize: '1rem' },
                    '& a': { color: '#00e5ff' },
                    '& hr': { border: 'none', borderTop: '1px solid rgba(255,255,255,0.15)', my: 1.5 },
                    '& table': { borderCollapse: 'collapse', width: '100%', my: 1, fontSize: '0.8rem' },
                    '& th, & td': { border: '1px solid rgba(0, 229, 255, 0.2)', p: 0.75, textAlign: 'left' },
                    '& th': { background: 'rgba(0, 229, 255, 0.1)', fontWeight: 600 },
                    // ✅ image fix
                    '& img': { maxWidth: '100%', height: 'auto', borderRadius: 2, my: 1, display: 'block' },
                  }}>
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeRaw]}
                      components={{
                        a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
                        img: ({ node, ...props }) => (
                          <img {...props} loading="lazy" alt={props.alt || ''} style={{ maxWidth: '100%', height: 'auto' }} />
                        ),
                        pre: ({ node, children, ...props }) => {
                          const text = extractText(node);
                          return (
                            <Box sx={{ position: 'relative' }}>
                              <IconButton
                                size="small"
                                onClick={() => { navigator.clipboard.writeText(text); setSnack({ severity: 'success', text: 'Code copied' }); }}
                                sx={{ position: 'absolute', top: 4, right: 4, color: 'rgba(255,255,255,0.6)', zIndex: 1 }}
                              ><CopyIcon fontSize="inherit" /></IconButton>
                              <pre {...props}>{children}</pre>
                            </Box>
                          );
                        },
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{message.content}</Typography>
                )}

                {message.sources && message.sources.length > 0 && (
                  <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {message.sources.map((source, idx) => (
                      <Chip key={idx} label={source} size="small" sx={{
                        background: 'rgba(0, 229, 255, 0.1)', border: '1px solid rgba(0, 229, 255, 0.3)', fontSize: '0.7rem',
                      }} />
                    ))}
                  </Box>
                )}

                {/* Usage / cost */}
                {message.usage && (
                  <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <UsageIcon sx={{ fontSize: 14, color: 'rgba(0,229,255,0.7)' }} />
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                      {message.usage.total_tokens ?? (message.usage.prompt_tokens ?? 0) + (message.usage.completion_tokens ?? 0)} tokens
                      {message.usage.cost_usd != null && ` · $${Number(message.usage.cost_usd).toFixed(5)}`}
                    </Typography>
                  </Box>
                )}
              </Paper>

              {/* Action row (assistant only, not while streaming) */}
              {message.role === 'assistant' && !isLoading && message.content && !message.isError && (
                <Box sx={{ display: 'flex', gap: 0.25, mt: 0.5 }}>
                  <Tooltip title="Copy">
                    <IconButton size="small" onClick={() => handleCopy(message)}>
                      {copiedId === message.id
                        ? <CheckIcon sx={{ fontSize: 16, color: '#00e5ff' }} />
                        : <CopyIcon sx={{ fontSize: 16 }} />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Regenerate">
                    <IconButton size="small" onClick={() => handleRegenerate(message.id)}>
                      <RegenerateIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Share">
                    <IconButton size="small" onClick={(e) => { setShareAnchor(e.currentTarget); setShareMsgId(message.id); }}>
                      <ShareIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}
            </Box>

            {message.role === 'user' && (
              <Avatar sx={{
                width: 32, height: 32, background: 'linear-gradient(45deg, #ff00e5, #ff0088)',
                boxShadow: '0 0 15px rgba(255, 0, 229, 0.4)',
              }}><PersonIcon fontSize="small" /></Avatar>
            )}
          </Box>
        ))}

        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 32, height: 32, background: 'linear-gradient(45deg, #00e5ff, #0088ff)' }}>
              <BotIcon fontSize="small" />
            </Avatar>
            <Paper elevation={0} sx={{
              p: 2, background: 'rgba(20, 20, 30, 0.8)', backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0, 229, 255, 0.3)', borderRadius: '20px 20px 20px 4px',
              display: 'flex', alignItems: 'center', gap: 1,
            }}>
              <CircularProgress size={16} sx={{ color: '#00e5ff' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>Searching documents...</Typography>
            </Paper>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Share menu */}
      <Menu anchorEl={shareAnchor} open={Boolean(shareAnchor)} onClose={() => setShareAnchor(null)}>
        <MenuItem onClick={() => {
          const msg = messages.find((m) => m.id === shareMsgId);
          if (msg) handleShare(msg);
        }}>Share via device…</MenuItem>
        <MenuItem onClick={() => {
          const msg = messages.find((m) => m.id === shareMsgId);
          if (msg) {
            const url = `${window.location.origin}${window.location.pathname}?msg=${msg.id}`;
            navigator.clipboard.writeText(url);
            setSnack({ severity: 'success', text: 'Link copied' });
            setShareAnchor(null);
          }
        }}>Copy link</MenuItem>
      </Menu>

      {/* Input */}
      <Paper elevation={0} sx={{
        p: 2, background: 'rgba(20, 20, 30, 0.9)', backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(0, 229, 255, 0.2)',
      }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            inputRef={inputRef} fullWidth multiline maxRows={4} placeholder="Type your message..."
            value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={handleKeyPress}
            disabled={isLoading}
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.05)', borderRadius: 3,
                '& fieldset': { borderColor: 'rgba(0, 229, 255, 0.3)' },
                '&:hover fieldset': { borderColor: 'rgba(0, 229, 255, 0.5)' },
                '&.Mui-focused fieldset': { borderColor: '#00e5ff', boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)' },
              },
            }}
          />
          <IconButton
            onClick={handleSend} disabled={!input.trim() || isLoading}
            sx={{
              background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
              boxShadow: '0 0 20px rgba(0, 229, 255, 0.5)', color: '#000',
              '&:hover': { boxShadow: '0 0 30px rgba(0, 229, 255, 0.8)' },
              '&.Mui-disabled': { background: 'rgba(255,255,255,0.1)', boxShadow: 'none', color: 'rgba(255,255,255,0.3)' },
            }}
          >
            {isLoading ? <CircularProgress size={24} sx={{ color: '#000' }} /> : <SendIcon />}
          </IconButton>
        </Box>
      </Paper>

      <Snackbar
        open={Boolean(snack)} autoHideDuration={2500} onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack?.severity || 'info'} onClose={() => setSnack(null)} variant="filled">{snack?.text}</Alert>
      </Snackbar>
    </Box>
  );
};

/** Pull plain text out of a hast node for code-copy */
function extractText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  if (Array.isArray(node.children)) return node.children.map(extractText).join('');
  return '';
}

export default ChatWindowStream;