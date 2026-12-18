// src/utils/errorHandler.js

/**
 * Extract the most relevant human-readable message from an error object.
 * Priority: backend payload → axios error → generic fallback.
 */
export const extractErrorMessage = (error) => {
  // 1. Backend structured responses (FastAPI / DRF / custom)
  const data = error?.response?.data;

  if (data) {
    // FastAPI: { detail: "..." } or { detail: [{ msg, loc, type }] }
    if (typeof data.detail === 'string' && data.detail.trim()) {
      return data.detail.trim();
    }
    if (Array.isArray(data.detail) && data.detail.length) {
      // Pydantic validation errors → join messages
      const msgs = data.detail
        .map((d) => (typeof d === 'string' ? d : d?.msg))
        .filter(Boolean);
      if (msgs.length) return msgs.join('; ');
    }

    // Generic shapes
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
    if (typeof data.msg === 'string' && data.msg.trim()) {
      return data.msg.trim();
    }

    // Nested error object: { error: { message: "..." } }
    if (data.error && typeof data.error === 'object') {
      if (typeof data.error.message === 'string' && data.error.message.trim()) {
        return data.error.message.trim();
      }
    }

    // Array of errors
    if (Array.isArray(data)) {
      const msgs = data
        .map((d) => (typeof d === 'string' ? d : d?.message || d?.msg))
        .filter(Boolean);
      if (msgs.length) return msgs.join('; ');
    }

    // Fallback: stringify small payloads
    if (typeof data === 'string' && data.trim()) return data.trim();
  }

  // 2. Axios-level messages (timeout, network, etc.)
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')) {
    return 'Request timed out. Please try again.';
  }
  if (error?.message === 'Network Error' || !error?.response) {
    return 'Network error — unable to reach the server.';
  }

  // 3. Axios default message
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }

  return 'Something went wrong. Please try again.';
};

/**
 * Map HTTP status → short title (used as toast title).
 */
export const getErrorTitle = (error) => {
  const status = error?.response?.status;

  if (status === 400) return 'Bad Request';
  if (status === 401) return 'Unauthorized';
  if (status === 403) return 'Forbidden';
  if (status === 404) return 'Not Found';
  if (status === 405) return 'Method Not Allowed';
  if (status === 408) return 'Request Timeout';
  if (status === 409) return 'Conflict';
  if (status === 422) return 'Validation Error';
  if (status === 429) return 'Too Many Requests';
  if (status >= 500 && status < 600) return 'Server Error';
  if (status) return `Error ${status}`;

  if (error?.code === 'ECONNABORTED') return 'Timeout';
  if (error?.message === 'Network Error') return 'Network Error';

  return 'Error';
};

/**
 * Normalize an axios error into a consistent shape:
 *   { title, message, status, original }
 * Attaches `userMessage`, `userTitle`, `status` back onto the error object
 * so consumers can read them without re-parsing.
 */
export const normalizeError = (error) => {
  const message = extractErrorMessage(error);
  const title = getErrorTitle(error);
  const status = error?.response?.status ?? null;

  // Mutate the error in place so downstream `catch (err)` blocks benefit
  if (error && typeof error === 'object') {
    error.userMessage = message;
    error.userTitle = title;
    error.status = status;
  }

  return { title, message, status, original: error };
};

/**
 * Should this error be shown to the user?
 * (e.g. skip toasts for canceled requests)
 */
export const isSilentError = (error) => {
  if (!error) return true;
  if (axios?.isCancel?.(error)) return true;
  if (error.code === 'ERR_CANCELED') return true;
  if (error.__silent === true) return true;
  return false;
};

// Import axios lazily only for isCancel — avoid circular import issues
import axios from 'axios';