import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { loadScrobbleHistory, saveScrobbleHistory } from 'localstorage';
import { throttle } from 'lodash-es';
import shortid from 'shortid';

import { findTrackCover } from 'utils/clients/lastfm/methods/findTrackCover';
import { clearList, emptyHistory, enqueueItems, setCounting, setTrackCover } from 'utils/scrobbles/history';
import { createScrobbleQueue } from 'utils/scrobbles/queue';
import { registerScrobbleHistoryHandlers } from 'utils/scrobbles/scrobbleHistoryBridge';

import type { PropsWithChildren } from 'react';
import type { Scrobble } from 'utils/types/scrobble';

const PERSIST_THROTTLE_MS = 2000;

const noCaptchaToken = () => '';

type ScrobbleHistoryValue = {
  /** Session history of scrobbles, oldest first, each carrying its submission status. */
  scrobbles: Scrobble[];
  unreadCount: number;
  /** Queues scrobbles for submission. The captcha getter is read fresh on every batch. */
  enqueue: (scrobbles: Partial<Scrobble>[], getCaptchaToken: () => string) => void;
  clearHistory: () => void;
  /** Enables counting newly enqueued scrobbles as unread (disabling also zeroes the count). */
  setUnreadCounting: (enabled: boolean) => void;
};

const ScrobbleHistoryContext = createContext<ScrobbleHistoryValue | null>(null);

/*
  Owns the scrobble history (the session log shown in the History tab) and the
  submission queue. State transitions live in utils/scrobbles/history; the
  batching/debouncing engine in utils/scrobbles/queue.
*/
export function ScrobbleHistoryProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState(loadScrobbleHistory);

  // The queue engine and cover lookups run from async callbacks; refs keep them
  // reading current values without re-creating the engine.
  const listRef = useRef(state.list);
  const captchaGetterRef = useRef<() => string>(noCaptchaToken);

  useEffect(() => {
    listRef.current = state.list;
  }, [state.list]);

  const queue = useMemo(
    () =>
      createScrobbleQueue({
        getList: () => listRef.current,
        update: setState,
        getCaptchaToken: () => captchaGetterRef.current(),
      }),
    []
  );

  useEffect(() => () => queue.destroy(), [queue]);

  // Flushing is driven by the list itself (after listRef is synced above), so a
  // flush triggered right after an enqueue always sees the fresh queue.
  useEffect(() => {
    if (state.list.some(({ status }) => status === 'queued')) {
      queue.requestFlush();
    }
  }, [queue, state.list]);

  const persist = useMemo(() => throttle(saveScrobbleHistory, PERSIST_THROTTLE_MS), []);

  useEffect(() => {
    persist(state.list);
  }, [persist, state.list]);

  const enqueue = useCallback((scrobbles: Partial<Scrobble>[], getCaptchaToken: () => string) => {
    captchaGetterRef.current = getCaptchaToken;

    const normalized = scrobbles.map(
      (scrobble, i) =>
        ({
          ...scrobble,
          id: shortid.generate(),
          setIndex: i,
          timestamp: scrobble.timestamp || new Date(),
        }) as Scrobble
    );

    for (const scrobble of normalized) {
      if (!scrobble.cover) {
        findTrackCover(scrobble).then((cover) => {
          if (cover) {
            setState((current) => setTrackCover(current, scrobble.id, cover));
          }
        });
      }
    }

    setState((current) => enqueueItems(current, normalized));
  }, []);

  const clearHistory = useCallback(() => setState(clearList), []);
  const setUnreadCounting = useCallback((enabled: boolean) => setState((current) => setCounting(current, enabled)), []);
  const reset = useCallback(() => setState(emptyHistory()), []);

  // Expose the reset to non-React callers (the logout flow) while mounted.
  useEffect(() => registerScrobbleHistoryHandlers({ reset }), [reset]);

  const value = useMemo(
    () => ({
      scrobbles: state.list,
      unreadCount: state.unreadCount,
      enqueue,
      clearHistory,
      setUnreadCounting,
    }),
    [state.list, state.unreadCount, enqueue, clearHistory, setUnreadCounting]
  );

  return <ScrobbleHistoryContext.Provider value={value}>{children}</ScrobbleHistoryContext.Provider>;
}

export function useScrobbleHistory() {
  const context = useContext(ScrobbleHistoryContext);
  if (!context) {
    throw new Error('useScrobbleHistory must be used within a ScrobbleHistoryProvider');
  }
  return context;
}
