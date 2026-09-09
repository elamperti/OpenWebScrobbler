import { sanitizeArtistName } from './common/sanitizeArtistName';

import { PROVIDER_DISCOGS } from 'Constants';

import type { QueryKey } from '@tanstack/react-query';
import type { Album } from 'utils/types/album';

export function albumGetInfoTransformer(album: any, discogsId?: string, queryKey?: QueryKey): Album {
  const hasArtist = Array.isArray(album?.artists) && album.artists.length > 0;
  const images = album?.images || [];

  let image = images.find((image) => image.type === 'primary') || null;
  if (!image) {
    image = images.find((image) => image.type === 'secondary') || null;
  }

  let artist = hasArtist ? sanitizeArtistName(album.artists[0].name) : '';
  if (artist.toLowerCase() === 'various') {
    artist = 'Various Artists';
  }

  const albumYear = album?.year || 0;

  return {
    discogsId,
    name: album?.title || '',
    artist,
    artistId: (hasArtist && album.artists[0].id) || null,
    source: PROVIDER_DISCOGS,
    releasedate: parseInt(albumYear) > 0 ? albumYear : undefined,
    url: '',
    cover: image && {
      sm: image.uri150,
      lg: image.resource_url,
    },
    coverSizes: image && {
      sm: 150,
      lg: image.width,
    },
    trackCount: album?.tracks?.length || 0,
    queryKey,
  };
}
