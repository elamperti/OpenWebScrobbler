const RELEASE_PREFIX = 'release-';

type DiscogsResult = { id?: number | string; type?: string; master_id?: number | string | null };

/*
  `discogsId` is a route parameter, so its two shapes are a bookmarkable URL
  contract: a bare master id, or a release id behind a `release-` prefix.
 */
export function parseDiscogsAlbumId(discogsId: string): { id: string; type: 'master' | 'release' } {
  const value = `${discogsId}`;

  if (value.startsWith(RELEASE_PREFIX)) {
    return { id: value.slice(RELEASE_PREFIX.length), type: 'release' };
  }

  return { id: value, type: 'master' };
}

/** Identifier for a search result, keyed on the type Discogs gave it. */
export function formatDiscogsAlbumId(album: DiscogsResult): string {
  if (album.type === 'master') {
    return `${album.master_id || album.id || ''}`;
  }

  return album.id ? `${RELEASE_PREFIX}${album.id}` : '';
}

/** Identifier for a release, resolving to its master when it has one. */
export function preferDiscogsMasterId(album: DiscogsResult): string {
  return album.master_id ? `${album.master_id}` : `${RELEASE_PREFIX}${album.id}`;
}
