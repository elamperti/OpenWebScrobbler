import { MAX_SCROBBLES_PER_REQUEST } from 'Constants';

import type { AlbumCover } from 'utils/types/album';
import type { Scrobble } from 'utils/types/scrobble';

export type ScrobbleHistoryState = {
  countNewScrobbles: boolean;
  unreadCount: number;
  list: Scrobble[];
};

/*
  Pure transitions over the scrobble history state (the session log shown in
  the History tab). Each takes the current state and returns the next one, so
  they compose with functional setState updates and stay trivially testable.
*/

// A last.fm scrobble entry as it comes in the API response for a submission.
type LastFmScrobbleResult = {
  timestamp: number;
  artist: { '#text': string };
  track: { '#text': string };
  album: { '#text': string };
  ignoredMessage: { code: string; '#text': string };
};

export function emptyHistory(): ScrobbleHistoryState {
  return {
    countNewScrobbles: false,
    unreadCount: 0,
    list: [],
  };
}

/** Appends scrobbles as `queued`, bumping the unread counter when it's enabled. */
export function enqueueItems(state: ScrobbleHistoryState, scrobbles: Scrobble[]): ScrobbleHistoryState {
  const newScrobbles = scrobbles.map((scrobble) => ({ ...scrobble, status: 'queued' as const }));

  return {
    ...state,
    unreadCount: state.countNewScrobbles ? (state.unreadCount || 0) + newScrobbles.length : 0,
    list: [...state.list, ...newScrobbles],
  };
}

/**
 * Picks the next batch of queued scrobbles to submit, mirroring the historical
 * newest-first `splice(-MAX, MAX)` selection. `remaining` counts the queued
 * scrobbles left for a follow-up batch.
 */
export function selectBatch(list: Scrobble[]): { batch: Scrobble[]; remaining: number } {
  const queued = list.filter(({ status }) => status === 'queued');
  const batch = queued.splice(-MAX_SCROBBLES_PER_REQUEST, MAX_SCROBBLES_PER_REQUEST);

  return { batch, remaining: queued.length };
}

/**
 * Marks a batch as `pending` under a shared scrobbleUUID. `setIndex` is
 * reassigned to the position within the batch so the API response (which is
 * batch-ordered) can be matched back even when one batch merges scrobbles
 * from different enqueue calls.
 */
export function markBatchPending(
  state: ScrobbleHistoryState,
  ids: string[],
  scrobbleUUID: string
): ScrobbleHistoryState {
  return {
    ...state,
    list: state.list.map((item) => {
      const batchIndex = ids.indexOf(item.id);
      if (batchIndex === -1) return item;
      return { ...item, scrobbleUUID, status: 'pending' as const, setIndex: batchIndex };
    }),
  };
}

/** Applies the per-track results of a submission, flagging tracks last.fm rejected. */
export function applyScrobbleResponse(
  state: ScrobbleHistoryState,
  scrobbleUUID: string,
  scrobbles: LastFmScrobbleResult[]
): ScrobbleHistoryState {
  if (!scrobbleUUID || !scrobbles) return state;
  const scrobblesToModify = state.list.filter((item) => item.scrobbleUUID === scrobbleUUID);

  if (scrobbles.length !== scrobblesToModify.length) {
    // eslint-disable-next-line no-console
    console.warn('Unexpected count discrepancy while updating scrobble props');
  }

  scrobbles.forEach((scrobble, i) => {
    const j = scrobblesToModify.findIndex((item) => item.setIndex === i);

    if (j === -1) {
      // eslint-disable-next-line no-console
      console.warn(`Unable to find scrobble with setIndex ${i} in set ${scrobbleUUID}`);
      return;
    }

    const scrobbleWasRejected = parseInt(scrobble.ignoredMessage.code) !== 0;
    const errorDescription = scrobbleWasRejected ? scrobble.ignoredMessage['#text'] || 'errors.lastfmRejected' : '';

    scrobblesToModify[j] = {
      ...scrobblesToModify[j],
      status: scrobbleWasRejected ? 'error' : 'success',
      errorDescription,
      timestamp: new Date(scrobble.timestamp * 1000),
      artist: scrobble.artist['#text'],
      track: scrobble.track['#text'],
      album: scrobble.album['#text'],
    } as Scrobble;
  });

  return {
    ...state,
    list: state.list.map((item) => {
      if (item.scrobbleUUID !== scrobbleUUID) {
        return item;
      } else {
        return {
          ...item,
          ...scrobblesToModify.find((modified) => modified.id === item.id),
        };
      }
    }),
  };
}

/** Overrides every scrobble in a batch, e.g. to flag a failed submission. */
export function markBatchError(
  state: ScrobbleHistoryState,
  scrobbleUUID: string,
  newProps: Partial<Scrobble>
): ScrobbleHistoryState {
  if (!scrobbleUUID || !newProps) return state;
  if (newProps.timestamp && newProps.timestamp.valueOf() === 0) {
    delete newProps.timestamp;
  }

  return {
    ...state,
    list: state.list.map((item) => {
      if (item.scrobbleUUID !== scrobbleUUID) {
        return item;
      } else {
        return {
          ...item,
          ...newProps,
        };
      }
    }),
  };
}

export function setTrackCover(state: ScrobbleHistoryState, id: string, cover: AlbumCover): ScrobbleHistoryState {
  return {
    ...state,
    list: state.list.map((item) => (item.id !== id ? item : { ...item, cover })),
  };
}

export function clearList(state: ScrobbleHistoryState): ScrobbleHistoryState {
  return {
    ...state,
    unreadCount: 0,
    list: [],
  };
}

export function setCounting(state: ScrobbleHistoryState, enabled: boolean): ScrobbleHistoryState {
  if (enabled) {
    return { ...state, countNewScrobbles: true };
  }
  return { ...state, unreadCount: 0, countNewScrobbles: false };
}
