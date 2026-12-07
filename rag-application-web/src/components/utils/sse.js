// utils/sse.js

/**
 * Read an SSE stream and dispatch parsed events.
 *
 * @param {ReadableStream<Uint8Array>} body   - fetch response.body
 * @param {(event: string, data: string) => void} onEvent
 * @param {(err: Error) => void} onError
 * @param {AbortSignal} [signal]
 */
export async function consumeSSE(body, onEvent, onError, signal) {
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel().catch(() => {});
        return;
      }

      const { value, done } = await reader.read();
      if (done) break;

      // stream: true preserves multi-byte characters split across reads
      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line (\n\n)
      let boundary;
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const rawFrame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        let eventName = 'message';
        const dataLines = [];

        for (const line of rawFrame.split('\n')) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            // SSE allows a leading space after data:
            dataLines.push(line.slice(5).replace(/^ /, ''));
          }
          // lines starting with ':' are comments (heartbeats) — ignore
        }

        if (dataLines.length > 0) {
          onEvent(eventName, dataLines.join('\n'));
        }
      }
    }
  } catch (err) {
    if (err.name !== 'AbortError') onError?.(err);
  } finally {
    try { reader.releaseLock(); } catch { /* ignore */ }
  }
}