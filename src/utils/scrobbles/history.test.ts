import {
  applyScrobbleResponse,
  clearList,
  emptyHistory,
  enqueueItems,
  markBatchError,
  markBatchPending,
  selectBatch,
  setCounting,
  setTrackCover,
} from './history';

import { MAX_SCROBBLES_PER_REQUEST } from 'Constants';

import type { Scrobble } from 'utils/types/scrobble';
import type { ScrobbleHistoryState } from './history';

function buildScrobble(overrides: Partial<Scrobble> = {}): Scrobble {
  return {
    id: '1',
    trackNumber: 1,
    artist: 'Fleetwood Mac',
    title: 'Dreams',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 257,
    status: 'queued',
    timestamp: new Date('2026-07-05T14:32:00'),
    ...overrides,
  };
}

function stateWith(list: Scrobble[], overrides: Partial<ScrobbleHistoryState> = {}): ScrobbleHistoryState {
  return { ...emptyHistory(), list, ...overrides };
}

describe('enqueueItems', () => {
  it('appends scrobbles as queued', () => {
    const state = enqueueItems(emptyHistory(), [buildScrobble({ status: 'error' })]);

    expect(state.list).toHaveLength(1);
    expect(state.list[0].status).toBe('queued');
    expect(state.unreadCount).toBe(0);
  });

  it('bumps the unread count only while counting is enabled', () => {
    const counting = setCounting(emptyHistory(), true);
    const state = enqueueItems(counting, [buildScrobble(), buildScrobble({ id: '2' })]);

    expect(state.unreadCount).toBe(2);
    expect(setCounting(state, false).unreadCount).toBe(0);
  });
});

describe('selectBatch', () => {
  it('takes only queued scrobbles', () => {
    const list = [buildScrobble({ id: '1', status: 'success' }), buildScrobble({ id: '2' })];

    const { batch, remaining } = selectBatch(list);

    expect(batch.map(({ id }) => id)).toEqual(['2']);
    expect(remaining).toBe(0);
  });

  it('caps the batch and reports the remaining queued scrobbles', () => {
    const list = Array.from({ length: MAX_SCROBBLES_PER_REQUEST + 20 }, (_, i) => buildScrobble({ id: `${i}` }));

    const { batch, remaining } = selectBatch(list);

    expect(batch).toHaveLength(MAX_SCROBBLES_PER_REQUEST);
    expect(remaining).toBe(20);
  });
});

describe('markBatchPending', () => {
  it('stamps the batch with the uuid and batch-local setIndex', () => {
    const list = [
      buildScrobble({ id: 'a', setIndex: 0 }),
      buildScrobble({ id: 'b', setIndex: 0 }), // from a different enqueue call
      buildScrobble({ id: 'c', setIndex: 1 }),
    ];

    const state = markBatchPending(stateWith(list), ['a', 'b', 'c'], 'uuid-1');

    expect(state.list.map(({ status }) => status)).toEqual(['pending', 'pending', 'pending']);
    expect(state.list.map(({ setIndex }) => setIndex)).toEqual([0, 1, 2]);
    expect(state.list.every(({ scrobbleUUID }) => scrobbleUUID === 'uuid-1')).toBe(true);
  });

  it('leaves scrobbles outside the batch untouched', () => {
    const list = [buildScrobble({ id: 'a' }), buildScrobble({ id: 'b' })];

    const state = markBatchPending(stateWith(list), ['b'], 'uuid-1');

    expect(state.list[0].status).toBe('queued');
    expect(state.list[0].scrobbleUUID).toBeUndefined();
  });
});

describe('applyScrobbleResponse', () => {
  const accepted = {
    timestamp: 1751725920,
    artist: 'Fleetwood Mac',
    track: 'Dreams',
    accepted: true,
  };

  it('marks accepted scrobbles as success', () => {
    const list = [buildScrobble({ id: 'a', status: 'pending', scrobbleUUID: 'uuid-1', setIndex: 0 })];

    const state = applyScrobbleResponse(stateWith(list), 'uuid-1', [accepted]);

    expect(state.list[0].status).toBe('success');
    expect(state.list[0].timestamp).toEqual(new Date(1751725920 * 1000));
  });

  it('applies the title last.fm corrected', () => {
    const list = [buildScrobble({ id: 'a', title: 'dreams', status: 'pending', scrobbleUUID: 'uuid-1', setIndex: 0 })];

    const state = applyScrobbleResponse(stateWith(list), 'uuid-1', [accepted]);

    expect(state.list[0].title).toBe('Dreams');
  });

  it('flags scrobbles rejected by last.fm per track', () => {
    const list = [
      buildScrobble({ id: 'a', status: 'pending', scrobbleUUID: 'uuid-1', setIndex: 0 }),
      buildScrobble({ id: 'b', title: 'The Chain', status: 'pending', scrobbleUUID: 'uuid-1', setIndex: 1 }),
    ];

    const state = applyScrobbleResponse(stateWith(list), 'uuid-1', [
      accepted,
      { ...accepted, accepted: false, ignoredReason: 'Artist was ignored' },
    ]);

    expect(state.list[0].status).toBe('success');
    expect(state.list[1].status).toBe('error');
    expect(state.list[1].errorDescription).toBe('Artist was ignored');
  });

  it('falls back to a generic reason when none was given', () => {
    const list = [buildScrobble({ id: 'a', status: 'pending', scrobbleUUID: 'uuid-1', setIndex: 0 })];

    const state = applyScrobbleResponse(stateWith(list), 'uuid-1', [{ ...accepted, accepted: false }]);

    expect(state.list[0].errorDescription).toBe('errors.lastfmRejected');
  });

  // Nothing is echoed back to match on, so the batch key plus the position within
  // it is the only pairing available while several batches are in flight.
  it('only touches the batch it was given', () => {
    const list = [
      buildScrobble({ id: 'a', status: 'pending', scrobbleUUID: 'uuid-1', setIndex: 0 }),
      buildScrobble({ id: 'b', status: 'pending', scrobbleUUID: 'uuid-2', setIndex: 0 }),
    ];

    const state = applyScrobbleResponse(stateWith(list), 'uuid-2', [{ ...accepted, accepted: false }]);

    expect(state.list[0].status).toBe('pending');
    expect(state.list[1].status).toBe('error');
  });
});

describe('markBatchError', () => {
  it('overrides only the scrobbles in the batch', () => {
    const list = [
      buildScrobble({ id: 'a', status: 'pending', scrobbleUUID: 'uuid-1' }),
      buildScrobble({ id: 'b', status: 'success', scrobbleUUID: 'uuid-0' }),
    ];

    const state = markBatchError(stateWith(list), 'uuid-1', {
      status: 'error',
      errorDescription: 'errors.apiCallFailed',
    });

    expect(state.list[0].status).toBe('error');
    expect(state.list[0].errorDescription).toBe('errors.apiCallFailed');
    expect(state.list[1].status).toBe('success');
  });
});

describe('setTrackCover / clearList', () => {
  it('sets the cover on the matching scrobble only', () => {
    const list = [buildScrobble({ id: 'a' }), buildScrobble({ id: 'b' })];
    const cover = { sm: 'small.png', lg: 'large.png' };

    const state = setTrackCover(stateWith(list), 'b', cover);

    expect(state.list[0].cover).toBeUndefined();
    expect(state.list[1].cover).toEqual(cover);
  });

  it('clears the list and the unread count', () => {
    const state = clearList(stateWith([buildScrobble()], { unreadCount: 3, countNewScrobbles: true }));

    expect(state.list).toHaveLength(0);
    expect(state.unreadCount).toBe(0);
    expect(state.countNewScrobbles).toBe(true);
  });
});
