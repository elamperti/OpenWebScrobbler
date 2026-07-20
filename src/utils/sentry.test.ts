import { resolveSentryEnvironment } from './sentry';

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
