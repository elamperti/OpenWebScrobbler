import { PROVIDER_DISCOGS } from 'Constants';

import { sanitizeArtistName } from './common/sanitizeArtistName';

import type { Album } from 'utils/types/album';

export function topAlbumsTransformer(response: any): Album[] {
  return (response?.data?.releases ?? [])
    .map((album) => ({
      artist: sanitizeArtistName(album.artist),
      discogsId: `${album.type === 'master' ? '' : 'release-'}${album.master_id || album.id}`,
      name: album.title,
      source: PROVIDER_DISCOGS,
      url: album.resource_url,
      releasedate: album.year,
      cover: {
        sm: album.thumb,
        lg: album.cover_image || '', // only returning thumb at the moment
      },
      coverSizes: {
        sm: 150,
        lg: 500,
      },
    }))
    .filter((album) => {
      return album.discogsId || album.artist;
    });
}
