import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { albumSearchTransformer } from '../transformers/albumSearchResponse.transformer';

export async function albumSearch(album: string, includeReleases?: boolean) {
  // `master` returns one row per album, `album` one per pressing.
  const { data } = await openscrobblerAPI.get('/discogs/search', {
    params: {
      type: includeReleases ? 'album' : 'master',
      q: album.toLowerCase(), // dedupes case-sensitive cached queries
    },
  });

  return albumSearchTransformer(data?.results);
}
