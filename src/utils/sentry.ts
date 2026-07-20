// Only channels that differ from NODE_ENV (e.g. beta) need REACT_APP_SENTRY_ENVIRONMENT set
export const resolveSentryEnvironment = (configured: string | undefined, nodeEnv: string): string =>
  configured || nodeEnv;
