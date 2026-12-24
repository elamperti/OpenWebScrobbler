import * as Sentry from '@sentry/react';

import { openscrobblerAPI } from '../apiClient';
import { setSessionToken } from '../sessionToken';
import { callbackTransformer, UNKNOWN_ERROR_CODE } from '../transformers/callback.transformer';

import type { AxiosError } from 'axios';

type LoginOutcome = { status?: number; body?: unknown; requestError?: AxiosError };

function requestLogin(lastfmToken: string, turnstileToken: string): Promise<LoginOutcome> {
  return (
    openscrobblerAPI
      .post('/auth/login', { token: lastfmToken, cfchallenge: turnstileToken }, { silenceAlerts: true })
      .then(({ status, data }) => ({ status, body: data }))
      // The callback view renders the failure itself, so a rejection has to come
      // back as data instead of propagating.
      .catch((requestError: AxiosError) => ({
        status: requestError?.response?.status,
        body: requestError?.response?.data,
        requestError,
      }))
  );
}

function describeUnexplainedFailure({ status, requestError }: LoginOutcome) {
  if (status) {
    return { code: 'INVALID_RESPONSE', message: `Unexpected response (HTTP ${status})` };
  }
  return {
    code: requestError?.code ?? UNKNOWN_ERROR_CODE,
    message: requestError?.message || 'Unknown error',
  };
}

function reportFailure({ code, message }: { code: string | number; message: string }, status?: number) {
  // A new error, because the Axios one carries the request body and its tokens.
  Sentry.captureException(new Error(`Last.fm login failed: ${code} (${message})`), {
    tags: { loginFailure: code },
    extra: { status, online: navigator.onLine },
    fingerprint: ['lastfm-login', String(code)],
  });
}

export async function validateLastfmToken(lastfmToken: string, turnstileToken: string) {
  const outcome = await requestLogin(lastfmToken, turnstileToken);
  const data = callbackTransformer(outcome.body);

  if (data.success && data.token) {
    setSessionToken(data.token);
  }

  // The API did not explain this one, so it is not an expected rejection.
  if (data.error?.code === UNKNOWN_ERROR_CODE) {
    data.error = describeUnexplainedFailure(outcome);
    reportFailure(data.error, outcome.status);
  }

  return data;
}
