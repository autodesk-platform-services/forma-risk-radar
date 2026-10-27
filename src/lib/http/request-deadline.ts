/** Keeps an active request alive until its fetch and response-body work settle. */
export async function withRequestDeadline<T>(
  timeoutMs: number,
  operation: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  // AbortSignal.timeout uses an unreferenced timer in Node. An active request
  // must keep the event loop alive even when its body has no other handles.
  const timeout = setTimeout(() => {
    controller.abort(new DOMException("Request timed out.", "TimeoutError"));
  }, timeoutMs);
  try {
    return await operation(controller.signal);
  } catch (error) {
    // A body-bounds rejection can happen before the response is consumed.
    // Cancel the remaining request work without exposing the operation error.
    controller.abort();
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
