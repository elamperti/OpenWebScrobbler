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
      scrobbles: {
        '@attr': { accepted: scrobbles.length, ignored: 0 },
        scrobble: scrobbles.map((scrobble) => ({
          timestamp: Math.floor(scrobble.timestamp.valueOf() / 1000),
          artist: { '#text': scrobble.artist },
          track: { '#text': scrobble.title },
          album: { '#text': scrobble.album },
          ignoredMessage: { code: '0', '#text': '' },
        })),
      },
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
    submit.mockImplementationOnce(() => Promise.resolve({ data: { message: 'nope' } } as any));

    queue.requestFlush();
    await vi.runOnlyPendingTimersAsync();

    expect(getState().list[0].status).toBe('error');
    expect(getState().list[0].errorDescription).toBe('errors.unexpectedResponse');
    expect(getState().list[0].errorMessage).toBe('nope');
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
