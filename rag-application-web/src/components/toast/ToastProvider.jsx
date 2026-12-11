// src/components/toast/ToastProvider.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Box, Typography, IconButton, Zoom, keyframes } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';

/* ---------------- config ---------------- */
const DEFAULT_CONFIG = {
  position: 'bottom-right', // 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
  duration: 4000,           // ms
  maxVisible: 5,            // max toasts stacked at once
  closable: true,           // show close (×) button
  pauseOnHover: true,       // pause auto-dismiss while hovered
};

/* ---------------- theme per type ---------------- */
const TYPES = {
  success: {
    accent: '#00ff88',
    bg: 'rgba(0,255,136,0.12)',
    border: 'rgba(0,255,136,0.45)',
    glow: 'rgba(0,255,136,0.35)',
    Icon: CheckCircleIcon,
    title: 'Success',
  },
  error: {
    accent: '#ff5c8a',
    bg: 'rgba(255,60,90,0.14)',
    border: 'rgba(255,60,90,0.5)',
    glow: 'rgba(255,60,90,0.4)',
    Icon: ErrorIcon,
    title: 'Error',
  },
  warning: {
    accent: '#ffaa00',
    bg: 'rgba(255,170,0,0.12)',
    border: 'rgba(255,170,0,0.45)',
    glow: 'rgba(255,170,0,0.35)',
    Icon: WarningIcon,
    title: 'Warning',
  },
  info: {
    accent: '#00e5ff',
    bg: 'rgba(0,229,255,0.12)',
    border: 'rgba(0,229,255,0.45)',
    glow: 'rgba(0,229,255,0.35)',
    Icon: InfoIcon,
    title: 'Info',
  },
};

/* ---------------- position styles ---------------- */
const POSITION_STYLES = {
  'top-left':      { top: 16, left: 16, alignItems: 'flex-start' },
  'top-center':    { top: 16, left: '50%', transform: 'translateX(-50%)', alignItems: 'center' },
  'top-right':     { top: 16, right: 16, alignItems: 'flex-end' },
  'bottom-left':   { bottom: 16, left: 16, alignItems: 'flex-start' },
  'bottom-center': { bottom: 16, left: '50%', transform: 'translateX(-50%)', alignItems: 'center' },
  'bottom-right':  { bottom: 16, right: 16, alignItems: 'flex-end' },
};

/* ---------------- animations ---------------- */
const slideIn = keyframes`
  from { opacity: 0; transform: translateY(12px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;
const progressShrink = keyframes`
  from { width: 100%; }
  to   { width: 0%; }
`;

/* ---------------- context ---------------- */
const ToastContext = createContext(null);

/* ---------------- global bridge (callable outside React) ---------------- */
const globalBridge = { push: () => {} };

let idCounter = 0;
const nextId = () => ++idCounter;

/* ---------------- single toast ---------------- */
const ToastItem = ({ toast, onDismiss, config }) => {
  const theme = TYPES[toast.type] ?? TYPES.info;
  const { Icon } = theme;
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(toast.duration);
  const startedAtRef = useRef(Date.now());
  const timerRef = useRef(null);

  const schedule = useCallback(
    (ms) => {
      clearTimeout(timerRef.current);
      startedAtRef.current = Date.now();
      remainingRef.current = ms;
      timerRef.current = setTimeout(() => onDismiss(toast.id), ms);
    },
    [onDismiss, toast.id]
  );

  useEffect(() => {
    if (toast.duration > 0) schedule(toast.duration);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast.id]);

  const handleEnter = () => {
    if (!toast.pauseOnHover || toast.duration <= 0) return;
    setPaused(true);
    const elapsed = Date.now() - startedAtRef.current;
    remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    clearTimeout(timerRef.current);
  };

  const handleLeave = () => {
    if (!toast.pauseOnHover || toast.duration <= 0) return;
    setPaused(false);
    schedule(remainingRef.current || toast.duration);
  };

  return (
    <Zoom in mountOnEnter unmountOnExit>
      <Box
        role="status"
        aria-live="polite"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.25,
          minWidth: 280,
          maxWidth: 420,
          p: 1.5,
          pr: 5,
          borderRadius: 2,
          background: 'rgba(15,15,22,0.96)',
          backdropFilter: 'blur(16px)',
          border: `1px solid ${theme.border}`,
          boxShadow: `0 0 24px ${theme.glow}, 0 8px 24px rgba(0,0,0,0.45)`,
          color: '#fff',
          overflow: 'hidden',
          animation: `${slideIn} 0.22s ease-out`,
        }}
      >
        {/* Accent left bar */}
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            background: theme.accent,
            boxShadow: `0 0 10px ${theme.accent}`,
          }}
        />

        {/* Icon */}
        <Box
          sx={{
            width: 32,
            height: 32,
            flexShrink: 0,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: theme.bg,
            border: `1px solid ${theme.border}`,
            color: theme.accent,
            ml: 0.5,
          }}
        >
          <Icon sx={{ fontSize: 18 }} />
        </Box>

        {/* Text */}
        <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, fontSize: '0.85rem', color: theme.accent, lineHeight: 1.3 }}
          >
            {toast.message || theme.title}
          </Typography>
          {toast.description && (
            <Typography
              variant="body2"
              sx={{
                mt: 0.25,
                fontSize: '0.78rem',
                color: 'rgba(255,255,255,0.72)',
                lineHeight: 1.45,
                wordBreak: 'break-word',
              }}
            >
              {toast.description}
            </Typography>
          )}
        </Box>

        {/* Close button */}
        {toast.closable && (
          <IconButton
            size="small"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            sx={{
              position: 'absolute',
              top: 6,
              right: 6,
              color: 'rgba(255,255,255,0.55)',
              '&:hover': { color: theme.accent, background: theme.bg },
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        )}

        {/* Progress bar */}
        {toast.duration > 0 && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 2,
              background: 'rgba(255,255,255,0.06)',
            }}
          >
            <Box
              sx={{
                height: '100%',
                width: '100%',
                background: theme.accent,
                animation: `${progressShrink} ${toast.duration}ms linear forwards`,
                animationPlayState: paused ? 'paused' : 'running',
                boxShadow: `0 0 8px ${theme.accent}`,
              }}
            />
          </Box>
        )}
      </Box>
    </Zoom>
  );
};

/* ---------------- provider ---------------- */
export const ToastProvider = ({
  children,
  position = DEFAULT_CONFIG.position,
  duration = DEFAULT_CONFIG.duration,
  maxVisible = DEFAULT_CONFIG.maxVisible,
  closable = DEFAULT_CONFIG.closable,
  pauseOnHover = DEFAULT_CONFIG.pauseOnHover,
}) => {
  const [toasts, setToasts] = useState([]);

  const config = useMemo(
    () => ({ position, duration, maxVisible, closable, pauseOnHover }),
    [position, duration, maxVisible, closable, pauseOnHover]
  );

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, description, options = {}) => {
      const id = nextId();
      const merged = {
        id,
        type,
        message,
        description,
        duration: options.duration ?? config.duration,
        closable: options.closable ?? config.closable,
        pauseOnHover: options.pauseOnHover ?? config.pauseOnHover,
      };
      setToasts((prev) => {
        const next = [...prev, merged];
        return next.length > config.maxVisible
          ? next.slice(next.length - config.maxVisible)
          : next;
      });
      return id;
    },
    [config]
  );

  /* Expose push to the global bridge so `toast.x()` works outside React */
  useEffect(() => {
    globalBridge.push = push;
    return () => {
      globalBridge.push = () => {};
    };
  }, [push]);

  const api = useMemo(
    () => ({
      success: (msg, desc, opts) => push('success', msg, desc, opts),
      error: (msg, desc, opts) => push('error', msg, desc, opts),
      warning: (msg, desc, opts) => push('warning', msg, desc, opts),
      info: (msg, desc, opts) => push('info', msg, desc, opts),
      dismiss,
      clear: () => setToasts([]),
    }),
    [push, dismiss]
  );

  const containerStyles = POSITION_STYLES[config.position] ?? POSITION_STYLES['bottom-right'];

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <Box
            sx={{
              position: 'fixed',
              zIndex: 2000,
              display: 'flex',
              flexDirection: config.position.startsWith('top') ? 'column' : 'column-reverse',
              gap: 1,
              pointerEvents: 'none',
              ...containerStyles,
            }}
          >
            {toasts.map((t) => (
              <Box key={t.id} sx={{ pointerEvents: 'auto' }}>
                <ToastItem toast={t} onDismiss={dismiss} config={config} />
              </Box>
            ))}
          </Box>,
          document.body
        )}
    </ToastContext.Provider>
  );
};

/* ---------------- hooks ---------------- */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider>');
  }
  return ctx;
};

/* ---------------- global toast (callable anywhere) ---------------- */
export const toast = {
  success: (msg, desc, opts) => globalBridge.push('success', msg, desc, opts),
  error: (msg, desc, opts) => globalBridge.push('error', msg, desc, opts),
  warning: (msg, desc, opts) => globalBridge.push('warning', msg, desc, opts),
  info: (msg, desc, opts) => globalBridge.push('info', msg, desc, opts),
};

export default ToastProvider;