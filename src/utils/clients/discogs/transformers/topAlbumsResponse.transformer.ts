import { formatDiscogsAlbumId } from '../discogsId';
import { sanitizeArtistName } from './common/sanitizeArtistName';

import { PROVIDER_DISCOGS } from 'Constants';

import type { Album } from 'utils/types/album';

export function topAlbumsTransformer(releases: any): Album[] {
  return (releases ?? [])
    .map((album) => ({
      artist: sanitizeArtistName(album.artist),
      discogsId: formatDiscogsAlbumId(album),
      name: album.title,
      source: PROVIDER_DISCOGS,
      url: album.resource_url,
      releasedate: album.year,
      cover: {
        sm: album.thumb,
        lg: album.cover_image || '', // Discogs doesn't always have a large image here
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
