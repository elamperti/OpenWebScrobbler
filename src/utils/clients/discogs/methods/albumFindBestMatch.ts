import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { preferDiscogsMasterId } from '../discogsId';

import type { Album } from 'utils/types/album';

/** Searches Discogs for the release matching an album, returning its best id. */
export async function albumFindBestMatch(album: Pick<Album, 'artist' | 'name'>): Promise<string | undefined> {
  const { data } = await openscrobblerAPI.get('/discogs/search', {
    params: {
      type: 'album',
      // toLowerCase dedupes case-sensitive cached queries
      artist: album.artist.toLowerCase(),
      title: album.name.toLowerCase(),
    },
  });

  const [bestMatch] = data?.results ?? [];

  if (bestMatch) {
    return preferDiscogsMasterId(bestMatch);
  }
}
