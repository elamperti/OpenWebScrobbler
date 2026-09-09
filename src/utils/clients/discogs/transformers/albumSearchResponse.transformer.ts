import { formatDiscogsAlbumId } from '../discogsId';

import { PROVIDER_DISCOGS } from 'Constants';

export function albumSearchTransformer(results: any) {
  return (results ?? [])
    .map((album) => {
      return {
        artist: '', // It's part of the name, impossible to tell
        discogsId: formatDiscogsAlbumId(album),
        name: album.title,
        source: PROVIDER_DISCOGS,
        url: `https://www.discogs.com/${album.type}/${album.id}`,
        releasedate: album.year && parseInt(album.year) > 0 ? album.year : undefined,
        cover: {
          sm: album.thumb,
          lg: album.cover_image,
        },
        coverSizes: {
          sm: 150,
          lg: 500,
        },
      };
    })
    .filter((album) => {
      return album.discogsId || album.artist;
    });
}
