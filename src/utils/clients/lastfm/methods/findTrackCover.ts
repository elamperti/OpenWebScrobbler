import { lastfmAPI } from '../apiClient';
import { coverTransformer } from '../transformers/cover.transformer';

import type { AlbumCover } from 'utils/types/album';

type TrackQuery = {
  artist: string;
  title: string;
  album?: string;
  albumArtist?: string;
};

/**
 * Looks up the cover art for a track, preferring album info when the album is
 * known. Cover art is a nice-to-have, so lookup failures resolve to null.
 */
export async function findTrackCover(track: TrackQuery): Promise<AlbumCover | null> {
  try {
    const response = await lastfmAPI.get('', {
      params: {
        method: track.album ? 'album.getInfo' : 'track.getInfo',
        artist: track.artist,
        track: track.title,
        album: track.album || '',
        albumArtist: track.albumArtist,
      },
    });

    const albumData = response?.data?.album || response?.data?.track?.album;
    return coverTransformer(albumData?.image);
  } catch {
    return null;
  }
}
