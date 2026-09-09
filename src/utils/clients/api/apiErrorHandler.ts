import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

import { createAlert } from 'components/AlertZone/alertBridge';
import { performLogOut } from 'utils/session';

import { setSessionToken } from './sessionToken';

import { DEFAULT_ALERT_DURATION, PERSISTENT_ALERT_DURATION } from 'Constants';

import type { AxiosError, AxiosInstance, AxiosResponse } from 'axios';

declare module 'axios' {
  // Suppresses the global alert for callers that render the error themselves.
  export interface AxiosRequestConfig {
    silenceAlerts?: boolean;
  }
}

const REFRESHED_TOKEN_HEADER = 'x-refreshed-token';

// Sessions slide on any authenticated response, errors included: skipping the
// error path would log users out as soon as their token ages out.
function persistRefreshedToken(response?: AxiosResponse) {
  const token = response?.headers?.[REFRESHED_TOKEN_HEADER];
  if (typeof token === 'string' && token) {
    setSessionToken(token);
  }
}

// Unmatched routes answer with a plain text body, so nothing here can assume JSON.
function errorCodeOf(response?: AxiosResponse): string | undefined {
  const data = response?.data;
  if (typeof data !== 'object' || data === null) return undefined;
  return (data as { error?: { code?: string } })?.error?.code;
}

// A burst of parallel requests can produce a burst of 401s, but there is only
// one session to end. Reset once a request succeeds again.
let sessionExpiryReported = false;

function reportSessionExpiry() {
  if (sessionExpiryReported) return;
  sessionExpiryReported = true;

  performLogOut({
    type: 'warning',
    title: '',
    message: 'loginAgain',
    duration: PERSISTENT_ALERT_DURATION,
    category: 'loginAgain',
  });
}

function handleAuthFailure(code?: string) {
  // No credentials were sent, which is what an anonymous visit looks like.
  if (code === 'NO_TOKEN') return;
  reportSessionExpiry();
}

function alertForStatus(status: number) {
  switch (status) {
    case 429:
      createAlert({
        duration: DEFAULT_ALERT_DURATION,
        icon: faExclamationTriangle,
        type: 'warning',
        title: 'slowDown',
        message: 'slowDownMessage',
        category: 'slowDown',
      });
      break;
    case 502:
      createAlert({
        type: 'danger',
        title: 'serviceUnavailable',
        message: 'lastfmUnavailable',
        category: 'serviceUnavailable',
      });
      break;
    case 503:
      // Same title, but the provider is fine: it's this API that is not.
      createAlert({
        type: 'danger',
        title: 'serviceUnavailable',
        category: 'serviceUnavailable',
      });
      break;
    case 504:
      createAlert({
        type: 'danger',
        title: 'unexpectedError',
        errorNumber: status,
        category: 'unexpectedError',
      });
      break;
    default:
      // 4xx are the caller's to render, and 5xx below have no useful wording.
      break;
  }
}

export function attachResponseHandler(client: AxiosInstance) {
  client.interceptors.response.use(
    (response) => {
      sessionExpiryReported = false;
      persistRefreshedToken(response);
      return response;
    },
    (error: AxiosError) => {
      persistRefreshedToken(error.response);

      const status = error.response?.status;

      if (status === 401) {
        // Runs regardless of `silenceAlerts`: an ended session has to end everywhere.
        handleAuthFailure(errorCodeOf(error.response));
      } else if (status && !error.config?.silenceAlerts) {
        alertForStatus(status);
      }

      return Promise.reject(error);
    }
  );
}
