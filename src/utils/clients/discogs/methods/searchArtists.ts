import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { artistsSearchTransformer } from '../transformers/artistsSearchResponse.transformer';

export async function searchArtists(artistName: string) {
  const { data } = await openscrobblerAPI.get('/discogs/search', {
    params: {
      type: 'artist',
      q: artistName.toLowerCase(),
    },
  });

  return artistsSearchTransformer(data?.results);
}
