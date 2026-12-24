import type { ErrorEvent } from '@sentry/react';

// Only channels that differ from NODE_ENV (e.g. beta) need REACT_APP_SENTRY_ENVIRONMENT set
export const resolveSentryEnvironment = (configured: string | undefined, nodeEnv: string): string =>
  configured || nodeEnv;

function redactValues(record: Record<string, any>) {
  Object.entries(record).forEach(([key, value]) => {
    if (typeof value === 'string') {
      record[key] = value.replace(/([?&]token=)[^&#\s]+/g, '$1[Filtered]');
    }
  });
}

/** Last.fm hands over the login token in the callback URL, which the SDK attaches to every event. */
export function redactUrlTokens(event: ErrorEvent): ErrorEvent {
  redactValues(event.request ?? {});
  redactValues(event.request?.headers ?? {});
  event.breadcrumbs?.forEach((breadcrumb) => {
    redactValues(breadcrumb);
    redactValues(breadcrumb.data ?? {});
  });

  return event;
}
