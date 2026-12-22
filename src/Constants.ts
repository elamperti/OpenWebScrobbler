// Various settings
export const AUDIOSCROBBLER_API_URL = 'https://ws.audioscrobbler.com/2.0/';
export const LASTFM_AUTH_URL =
  `https://www.last.fm/api/auth?api_key=${process.env.REACT_APP_LASTFM_API_KEY}` +
  `&cb=${window.location.protocol}//${window.location.host}/lastfm/callback/`;
export const LASTFM_APPLICATIONS_URL = 'https://www.last.fm/settings/applications';
export const PATREON_AUTH_URL = `https://www.patreon.com/oauth2/authorize?response_type=code&client_id=${process.env.REACT_APP_PATREON_CLIENT_ID}&redirect_uri=${window.location.protocol}//${process.env.REACT_APP_HOST}/patreon/callback`;
// Same-origin `/api` in development and test, where Vite proxies it to the local API.
export const OPENSCROBBLER_API_URL = process.env.REACT_APP_API_URL || '/api';
export const CONSIDER_HISTORY_STALE_AFTER = 5 * 60 * 1000; // 5 minutes
export const SETTINGS_DEBOUNCE_PERIOD = 3 * 1000; // 3 seconds
export const SCROBBLING_DEBOUNCE_PERIOD = 4 * 1000; // 4 seconds
export const LASTFM_API_RATE_LIMIT = 0; // At this moment is 5 rq/s over 5m per originating IP
export const MAX_SCROBBLES_PER_REQUEST = 50;
export const MAX_RECENT_USERS = 6;
export const MAX_RECENT_ALBUMS = 8;
export const DEFAULT_SONG_DURATION = 3 * 60; // ToDo: use this value when skipping time forward after scrobble
// Live music is unpredictable, but usually the band takes a few seconds to breathe / introduce song.
// Adding some leeway to encapsulate this, but it will never be perfect.
export const DEFAULT_CONCERT_INTERVAL_DURATION = 2 * 60;
export const MAX_SIMULTANEOUS_ALERTS = 2;
// Alert lifetime, in seconds. A duration of -1 means the alert is persistent
// (never auto-dismissed and kept across route changes).
export const DEFAULT_ALERT_DURATION = 8;
export const PERSISTENT_ALERT_DURATION = -1;
// Warn about the Spotify connection on Last.fm when it expires within this many days
export const LASTFM_EXPIRY_RECONNECT_DAYS = 10;
export const LASTFM_EXPIRY_SNOOZE_PERIOD = 24 * 60 * 60 * 1000; // 24 hours

// ToDo: improve this
export type Provider = 'lastfm' | 'discogs' | 'spotify' | 'setlistfm';

export const PROVIDER_LASTFM = 'lastfm' satisfies Provider;
export const PROVIDER_DISCOGS = 'discogs' satisfies Provider;
export const PROVIDER_SPOTIFY = 'spotify' satisfies Provider;
export const PROVIDER_SETLISTFM = 'setlistfm' satisfies Provider;

export const PROVIDER_NAME = Object.freeze({
  [PROVIDER_LASTFM]: 'Last.fm',
  [PROVIDER_DISCOGS]: 'Discogs',
  [PROVIDER_SPOTIFY]: 'Spotify',
  [PROVIDER_SETLISTFM]: 'Setlist.fm',
});

// Referral link generation
export const getAmznLink = (artist: string, album: string) => {
  if (artist === album) {
    album = '';
  }
  return (
    atob('aHR0cHM6Ly93d3cuYW1hem9uLmNvbS9ncC9zZWFyY2g/aWU9VVRGOCZpbmRleD1tdXNpYyZrZXl3b3Jkcz0=') +
    encodeURIComponent(`${artist} ${album || ''}`.trim()) +
    atob('JnRhZz1vcGVuc2Nyb2JibGVyLTIwJmxpbmtDb2RlPXVyMiZjYW1wPTE3ODkmY3JlYXRpdmU9OTMyNQ==')
  );
};

export const getTurnstileSiteKey = (): string => {
  if (process.env.NODE_ENV === 'test') {
    return null;
  }
  return process.env.REACT_APP_CF_TURNSTILE_SITE_KEY;
};
