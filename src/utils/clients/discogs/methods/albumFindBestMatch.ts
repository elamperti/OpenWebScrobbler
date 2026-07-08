import { discogsAPI } from 'utils/clients/discogs/apiClient';

import type { Album } from 'utils/types/album';

/** Searches Discogs for the release matching an album, returning its best id. */
export async function albumFindBestMatch(album: Pick<Album, 'artist' | 'name'>): Promise<string | number | undefined> {
  const { data } = await discogsAPI.get('', {
    params: {
      method: 'album.search',
      type: 'release',
      // toLowerCase dedupes case-sensitive cached queries
      artist: album.artist.toLowerCase(),
      title: album.name.toLowerCase(),
    },
  });

  if (data.results && data.results.length > 0) {
    return data.results[0].master_id || data.results[0].id;
  }
}
