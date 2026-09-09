import * as Sentry from '@sentry/react';
import ReactGA from 'react-ga-neo';

// `user` held the v2 profile blob, superseded by `userProfile`; both are cleared
// so nobody is left with a stale one.
const userKeys = ['user', 'userProfile', 'token', 'hashedUID', 'recentAlbums', 'recentUsers'];

/** Drops the session locally: the API has no logout endpoint and no server-side revocation. */
export function logout() {
  ReactGA.set({
    userId: undefined,
  });

  userKeys.forEach((key) => localStorage.removeItem(key));

  Sentry.setUser(null);
}
