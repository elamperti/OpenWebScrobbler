import { debounce } from 'lodash-es';
import shortid from 'shortid';

import { scrobble as submitScrobbles } from 'utils/clients/api/methods/scrobble';
import { castArray } from 'utils/common';

import { applyScrobbleResponse, markBatchError, markBatchPending, selectBatch } from './history';

import { SCROBBLING_DEBOUNCE_PERIOD } from 'Constants';

import type { Scrobble } from 'utils/types/scrobble';
import type { ScrobbleHistoryState } from './history';

// Wait period between consecutive batch submissions
const QUEUE_FLUSH_SPACING = 500;

type ScrobbleQueueDeps = {
  getList: () => Scrobble[];
  update: (transition: (state: ScrobbleHistoryState) => ScrobbleHistoryState) => void;
  getCaptchaToken: () => string;
  submit?: typeof submitScrobbles;
};

export type ScrobbleQueue = {
  /** Debounced (leading + trailing) trigger to submit whatever is queued. */
  requestFlush: () => void;
  destroy: () => void;
};

/**
 * Submits queued scrobbles in batches of up to MAX_SCROBBLES_PER_REQUEST,
 * spacing consecutive batches and debouncing bursts of enqueues. Framework-free:
 * it only reads the list and applies history transitions through `update`.
 */
export function createScrobbleQueue({
  getList,
  update,
  getCaptchaToken,
  submit = submitScrobbles,
}: ScrobbleQueueDeps): ScrobbleQueue {
  let chainTimer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  function flushNow() {
    if (destroyed) return;
    const { batch, remaining } = selectBatch(getList());
    if (batch.length === 0) return;

    const scrobbleUUID = shortid.generate();
    const ids = batch.map(({ id }) => id);
    update((state) => markBatchPending(state, ids, scrobbleUUID));

    submit(batch, scrobbleUUID, getCaptchaToken())
      .then((response) => {
        const scrobbles = response?.data?.scrobbles;
        if (scrobbles?.['@attr']) {
          update((state) => applyScrobbleResponse(state, scrobbleUUID, castArray(scrobbles.scrobble)));
        } else {
          if (process.env.NODE_ENV === 'development') {
            // eslint-disable-next-line no-console
            console.error('Unexpected scrobble response', response?.data);
          }
          update((state) =>
            markBatchError(state, scrobbleUUID, {
              status: 'error',
              errorMessage: response?.data?.message,
              errorDescription: 'errors.unexpectedResponse',
            })
          );
        }
      })
      .catch(() => {
        update((state) =>
          markBatchError(state, scrobbleUUID, {
            status: 'error',
            errorDescription: 'errors.apiCallFailed',
          })
        );
      });

    if (remaining > 0) {
      chainTimer = setTimeout(flushNow, QUEUE_FLUSH_SPACING);
    }
  }

  const requestFlush = debounce(flushNow, SCROBBLING_DEBOUNCE_PERIOD, { leading: true, trailing: true });

  return {
    requestFlush,
    destroy: () => {
      destroyed = true;
      requestFlush.cancel();
      if (chainTimer) clearTimeout(chainTimer);
    },
  };
}
