import type { ScrobbleHistoryState } from 'utils/scrobbles/history';
import type { Scrobble } from 'utils/types/scrobble';

const SCROBBLE_HISTORY_KEY = 'scrobbleHistory';
const LEGACY_STATE_KEY = 'state'; // Redux-era persisted blob, migrated on load
const MAX_PERSISTED_SCROBBLES = 100;

function reviveDates(key: string, value: unknown) {
  if (key === 'timestamp') {
    return new Date(value as string);
  }
  return value;
}

// In-flight scrobbles are not worth resurrecting after a reload: they were
// never confirmed, and re-sending them could duplicate scrobbles.
function pruneForStorage(list: Scrobble[]): Scrobble[] {
  return list
    .filter((scrobble) => scrobble.status !== 'queued' && scrobble.status !== 'pending')
    .slice(-MAX_PERSISTED_SCROBBLES);
}

export function saveScrobbleHistory(list: Scrobble[]): void {
  saveToLocalStorage(SCROBBLE_HISTORY_KEY, JSON.stringify({ list: pruneForStorage(list) }));
}

export function loadScrobbleHistory(): ScrobbleHistoryState {
  let list: Scrobble[] = [];

  try {
    const stored = loadFromLocalStorage(SCROBBLE_HISTORY_KEY);
    if (stored) {
      list = JSON.parse(stored, reviveDates)?.list ?? [];
    } else {
      // One-time migration from the legacy Redux-persisted blob
      const legacy = loadFromLocalStorage(LEGACY_STATE_KEY);
      if (legacy) {
        list = pruneForStorage(JSON.parse(legacy, reviveDates)?.scrobbles?.list ?? []);
        saveToLocalStorage(SCROBBLE_HISTORY_KEY, JSON.stringify({ list }));
        localStorage.removeItem(LEGACY_STATE_KEY);
      }
    }
  } catch (error) {
    list = [];
  }

  return {
    countNewScrobbles: false,
    unreadCount: 0,
    list: Array.isArray(list) ? list : [],
  };
}

export function saveToLocalStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`Saving to local storage failed (${key})`);
  }
}

export function loadFromLocalStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

/* Legacy helpers for the Redux store, removed along with it. */

export function loadState() {
  const serializedState = loadFromLocalStorage(LEGACY_STATE_KEY);
  if (serializedState === null) return undefined;
  return JSON.parse(serializedState, reviveDates) || null;
}

export function saveState(state: unknown): void {
  saveToLocalStorage(LEGACY_STATE_KEY, JSON.stringify(state));
}
