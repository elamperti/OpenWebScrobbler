import type { Scrobble } from 'utils/types/scrobble';

export type ScrobbleRequestTrack = {
  artist: string;
  track: string;
  album?: string;
  albumArtist?: string;
  timestamp: string;
};

/*
  Builds the request payload. Optional fields are omitted when empty rather than
  sent as empty strings, which the API rejects outright.
 */
export function prepareScrobbles(scrobbles: Partial<Scrobble>[]): ScrobbleRequestTrack[] {
  return scrobbles.map((scrobble) => {
    const track: ScrobbleRequestTrack = {
      artist: scrobble.artist,
      track: scrobble.title,
      timestamp: new Date(scrobble.timestamp).toISOString(),
    };

    if (scrobble.album) {
      track.album = scrobble.album;
    }
    if (scrobble.albumArtist) {
      track.albumArtist = scrobble.albumArtist;
    }

    return track;
  });
}
