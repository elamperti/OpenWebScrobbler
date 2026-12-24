import { redactUrlTokens, resolveSentryEnvironment } from './sentry';

import type { ErrorEvent } from '@sentry/react';

describe('resolveSentryEnvironment', () => {
  it('uses the configured environment when set', () => {
    expect(resolveSentryEnvironment('beta', 'production')).toBe('beta');
  });

  it('falls back to NODE_ENV when the configured environment is undefined', () => {
    expect(resolveSentryEnvironment(undefined, 'production')).toBe('production');
  });

  // CI expands an unset GitHub variable to an empty string, not to undefined
  it('falls back to NODE_ENV when the configured environment is empty', () => {
    expect(resolveSentryEnvironment('', 'production')).toBe('production');
  });
});

describe('redactUrlTokens', () => {
  const callbackUrl = 'https://openscrobbler.com/lastfm/callback/?token=s3cret&hl=es';

  it('removes the login token from everywhere the SDK records a URL', () => {
    const event = {
      type: undefined,
      request: { url: callbackUrl, headers: { Referer: callbackUrl } },
      breadcrumbs: [
        { category: 'navigation', data: { from: '/?token=s3cret', to: '/lastfm/callback/?token=s3cret' } },
        { category: 'console', message: `Visited ${callbackUrl}` },
      ],
    } as ErrorEvent;

    const redacted = redactUrlTokens(event);

    expect(JSON.stringify(redacted)).not.toContain('s3cret');
    expect(redacted.request.url).toBe('https://openscrobbler.com/lastfm/callback/?token=[Filtered]&hl=es');
  });

  it('leaves events without a token as they were', () => {
    const event = {
      type: undefined,
      request: { url: 'https://openscrobbler.com/scrobble/song' },
      breadcrumbs: [{ category: 'xhr', data: { url: '/api/user', status_code: 200 } }],
    } as ErrorEvent;

    expect(redactUrlTokens(structuredClone(event))).toEqual(event);
  });

  it('accepts an event with neither request nor breadcrumbs', () => {
    expect(redactUrlTokens({ type: undefined })).toEqual({ type: undefined });
  });
});
