import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AlertProvider } from 'components/AlertZone';
import { ScrobbleHistoryProvider } from 'hooks/useScrobbleHistory';

import type { FC } from 'react';
import type { Scrobble } from 'utils/types/scrobble';
import type { Track } from 'utils/types/track';

// Shared helpers for the Scrobble stories. Not a *.stories file, so Storybook
// does not pick it up as a story module (and the app tsconfig type-checks it,
// hence no @storybook/* type import here).

const queryClient = new QueryClient();

// Most Scrobble components read settings from TanStack Query and enqueue through
// the scrobble history (useScrobbleAgain). The global preview provides neither.
export const withScrobbleProviders = (Story: FC) => (
  <AlertProvider>
    <ScrobbleHistoryProvider>
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    </ScrobbleHistoryProvider>
  </AlertProvider>
);

const cover = {
  sm: 'https://lastfm.freetls.fastly.net/i/u/64s/349d64820e124b77cb5275ab03042693.png',
  lg: 'https://lastfm.freetls.fastly.net/i/u/300x300/349d64820e124b77cb5275ab03042693.png',
};

export const sampleScrobble: Scrobble = {
  id: '1',
  trackNumber: 1,
  artist: 'Fleetwood Mac',
  title: 'Dreams',
  album: 'Rumours',
  albumArtist: 'Fleetwood Mac',
  cover,
  duration: 257,
  status: 'success',
  timestamp: new Date('2026-07-05T14:32:00'),
};

// One entry per status, for lists that show mixed states.
export const sampleScrobbles: Scrobble[] = [
  { ...sampleScrobble },
  {
    ...sampleScrobble,
    id: '2',
    title: 'The Chain',
    duration: 271,
    cover,
    status: 'queued',
    timestamp: new Date('2026-07-05T14:36:00'),
  },
  {
    ...sampleScrobble,
    id: '3',
    title: 'Go Your Own Way',
    duration: 218,
    cover,
    status: 'pending',
    timestamp: new Date('2026-07-05T14:40:00'),
  },
  {
    ...sampleScrobble,
    id: '4',
    title: 'Never Going Back Again',
    duration: 134,
    cover: undefined,
    status: 'error',
    errorMessage: 'Track rejected by Last.fm',
    timestamp: new Date('2026-07-05T14:44:00'),
  },
];

export const sampleTracks: Track[] = [
  {
    id: '1',
    trackNumber: 1,
    artist: 'Fleetwood Mac',
    title: 'Second Hand News',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 176,
  },
  {
    id: '2',
    trackNumber: 2,
    artist: 'Fleetwood Mac',
    title: 'Dreams',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 257,
  },
  {
    id: '3',
    trackNumber: 3,
    artist: 'Fleetwood Mac',
    title: 'Never Going Back Again',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 134,
  },
  {
    id: '4',
    trackNumber: 4,
    artist: 'Fleetwood Mac',
    title: 'Don’t Stop',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 191,
  },
  {
    id: '5',
    trackNumber: 5,
    artist: 'Fleetwood Mac',
    title: 'Go Your Own Way',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 218,
  },
];
