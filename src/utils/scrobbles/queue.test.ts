import { emptyHistory, enqueueItems } from './history';
import { createScrobbleQueue } from './queue';

import { MAX_SCROBBLES_PER_REQUEST, SCROBBLING_DEBOUNCE_PERIOD } from 'Constants';

import type { Scrobble } from 'utils/types/scrobble';
import type { ScrobbleHistoryState } from './history';

function buildScrobbles(count: number): Scrobble[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${i}`,
    trackNumber: i + 1,
    artist: 'Fleetwood Mac',
    title: `Track ${i}`,
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 200,
    status: 'queued' as const,
    timestamp: new Date('2026-07-05T14:32:00'),
  }));
}

function acceptedResponseFor(scrobbles: Scrobble[]) {
  return {
    data: {
      success: true,
      accepted: scrobbles.length,
      ignored: 0,
      tracks: scrobbles.map((scrobble) => ({
        timestamp: Math.floor(scrobble.timestamp.valueOf() / 1000),
        artist: scrobble.artist,
        track: scrobble.title,
        accepted: true,
      })),
    },
  };
}

function createHarness(initialScrobbles: Scrobble[]) {
  let state: ScrobbleHistoryState = enqueueItems(emptyHistory(), initialScrobbles);
  const submit = vi.fn((batch: Scrobble[]) => Promise.resolve(acceptedResponseFor(batch)));
  const getCaptchaToken = vi.fn(() => 'captcha-token');

  const queue = createScrobbleQueue({
    getList: () => state.list,
    update: (transition) => {
      state = transition(state);
    },
    getCaptchaToken,
    submit: submit as any,
  });

  return {
    queue,
    submit,
    getCaptchaToken,
    getState: () => state,
    enqueue: (scrobbles: Scrobble[]) => {
      state = enqueueItems(state, scrobbles);
    },
  };
}

describe('createScrobbleQueue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('flushes immediately on the leading edge', () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(2));

    queue.requestFlush();

    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0][0]).toHaveLength(2);
    expect(getState().list.every(({ status }) => status === 'pending')).toBe(true);
  });

  it('debounces bursts into a single trailing flush', async () => {
    const { queue, submit, enqueue } = createHarness(buildScrobbles(1));

    queue.requestFlush();
    expect(submit).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0); // settle the first submission without expiring the debounce

    // Two more enqueues within the debounce window
    enqueue(buildScrobbles(2).map((scrobble, i) => ({ ...scrobble, id: `late-${i}` })));
    queue.requestFlush();
    queue.requestFlush();
    expect(submit).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(SCROBBLING_DEBOUNCE_PERIOD);
    expect(submit).toHaveBeenCalledTimes(2);
    expect(submit.mock.calls[1][0].map(({ id }: Scrobble) => id)).toEqual(['late-0', 'late-1']);
  });

  it('splits large queues into spaced batches', async () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(MAX_SCROBBLES_PER_REQUEST * 2 + 20));

    queue.requestFlush();
    expect(submit).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(500);
    expect(submit).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(500);
    expect(submit).toHaveBeenCalledTimes(3);

    submit.mock.calls.forEach(([batch]) => {
      expect(batch.length).toBeLessThanOrEqual(MAX_SCROBBLES_PER_REQUEST);
    });

    await vi.runOnlyPendingTimersAsync();
    expect(getState().list.every(({ status }) => status === 'success')).toBe(true);
  });

  it('reads a fresh captcha token for every batch', async () => {
    const { queue, getCaptchaToken } = createHarness(buildScrobbles(MAX_SCROBBLES_PER_REQUEST + 1));

    queue.requestFlush();
    await vi.advanceTimersByTimeAsync(500);

    expect(getCaptchaToken).toHaveBeenCalledTimes(2);
  });

  it('marks the batch as errored when the submission fails', async () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(1));
    submit.mockImplementationOnce(() => Promise.reject(new Error('network')));

    queue.requestFlush();
    await vi.runOnlyPendingTimersAsync();

    expect(getState().list[0].status).toBe('error');
    expect(getState().list[0].errorDescription).toBe('errors.apiCallFailed');
  });

  it('marks the batch as errored on an unexpected response shape', async () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(1));
    submit.mockImplementationOnce(() =>
      Promise.resolve({ data: { success: false, error: { message: 'nope' } } } as any)
    );

    queue.requestFlush();
    await vi.runOnlyPendingTimersAsync();

    expect(getState().list[0].status).toBe('error');
    expect(getState().list[0].errorDescription).toBe('errors.unexpectedResponse');
    expect(getState().list[0].errorMessage).toBe('nope');
  });

  // A 2xx with no per-track results says nothing about what was scrobbled, and
  // scrobbles are the one call where guessing is worse than reporting a failure.
  it('does not accept a success without per-track results', async () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(1));
    submit.mockImplementationOnce(() => Promise.resolve({ data: { success: true, accepted: 1 } } as any));

    queue.requestFlush();
    await vi.runOnlyPendingTimersAsync();

    expect(getState().list[0].status).toBe('error');
    expect(getState().list[0].errorDescription).toBe('errors.unexpectedResponse');
  });

  // The API echoes no batch identifier, so results are paired by the local batch
  // key and the position within it. That has to hold with batches overlapping.
  it('resolves concurrent batches onto their own rows', async () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(MAX_SCROBBLES_PER_REQUEST + 1));
    const pending: Array<() => void> = [];

    submit.mockImplementation((batch: Scrobble[]) => {
      return new Promise((resolve) => {
        pending.push(() => resolve(acceptedResponseFor(batch)));
      });
    });

    queue.requestFlush();
    await vi.advanceTimersByTimeAsync(500);
    expect(pending).toHaveLength(2);

    // Second batch answers first
    pending[1]();
    await vi.advanceTimersByTimeAsync(0);

    const bySecondBatch = getState().list.filter(({ status }) => status === 'success');
    expect(bySecondBatch).toHaveLength(1);

    pending[0]();
    await vi.runOnlyPendingTimersAsync();

    expect(getState().list.every(({ status }) => status === 'success')).toBe(true);
    expect(getState().list.map(({ title }) => title)).toEqual(
      buildScrobbles(MAX_SCROBBLES_PER_REQUEST + 1).map(({ title }) => title)
    );
  });

  it('marks one batch as errored without touching another still in flight', async () => {
    const { queue, submit, getState } = createHarness(buildScrobbles(MAX_SCROBBLES_PER_REQUEST + 1));
    const pending: Array<() => void> = [];
    const failing: Array<(error: any) => void> = [];

    submit.mockImplementation((batch: Scrobble[]) => {
      return new Promise((resolve, reject) => {
        pending.push(() => resolve(acceptedResponseFor(batch)));
        failing.push(reject);
      });
    });

    queue.requestFlush();
    await vi.advanceTimersByTimeAsync(500);

    failing[0](new Error('network'));
    await vi.advanceTimersByTimeAsync(0);

    const statuses = getState().list.map(({ status }) => status);
    expect(statuses.filter((status) => status === 'error')).toHaveLength(MAX_SCROBBLES_PER_REQUEST);
    expect(statuses.filter((status) => status === 'pending')).toHaveLength(1);
  });

  it('stops flushing after destroy', () => {
    const { queue, submit } = createHarness(buildScrobbles(MAX_SCROBBLES_PER_REQUEST + 1));

    queue.requestFlush();
    expect(submit).toHaveBeenCalledTimes(1);

    queue.destroy();
    vi.advanceTimersByTime(5000);
    expect(submit).toHaveBeenCalledTimes(1);
  });
});
