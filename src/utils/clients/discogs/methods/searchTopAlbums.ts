import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { topAlbumsTransformer } from '../transformers/topAlbumsResponse.transformer';

export async function searchTopAlbums(discogsId: string) {
  const { data } = await openscrobblerAPI.get(`/discogs/artist/${discogsId}/albums`);

  return topAlbumsTransformer(data?.releases);
}
