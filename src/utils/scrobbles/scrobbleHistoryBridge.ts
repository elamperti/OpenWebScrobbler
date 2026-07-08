type ScrobbleHistoryHandlers = {
  reset: () => void;
};

// Lets code outside React (the logout flow triggered by the axios interceptor)
// reset the history held by the mounted ScrobbleHistoryProvider
let handlers: ScrobbleHistoryHandlers | null = null;

/** Called by ScrobbleHistoryProvider on mount. Returns an unsubscribe to clear the handlers. */
export function registerScrobbleHistoryHandlers(fns: ScrobbleHistoryHandlers) {
  handlers = fns;
  return () => {
    if (handlers === fns) handlers = null;
  };
}

/** Clears the scrobble history from anywhere. No-op if no provider is mounted. */
export function resetScrobbleHistory(): void {
  handlers?.reset();
}
