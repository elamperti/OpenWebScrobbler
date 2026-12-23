import { countBy, max } from 'lodash-es';

import { sanitizeArtistName } from 'utils/clients/discogs/transformers/common/sanitizeArtistName';

import { PROVIDER_DISCOGS } from 'Constants';

import type { Album } from 'utils/types/album';

const ALBUMS_TO_COMPARE = 50;
const DOMINANT_ARTIST_RATIO = 0.4;
const DISCOGS_TITLE_SEPARATOR = ' - ';

// Discogs search results don't include the artist, only an "Artist - Album" title
function getDiscogsArtist(title = '') {
  const separatorPosition = title.indexOf(DISCOGS_TITLE_SEPARATOR);
  if (separatorPosition === -1) return '';

  // An asterisk marks a variation of the artist name
  const artist = title.slice(0, separatorPosition).trim().replace(/\*$/, '');
  return sanitizeArtistName(artist);
}

function getComparableArtist(album: Album) {
  const artist = album.source === PROVIDER_DISCOGS && !album.artist ? getDiscogsArtist(album.name) : album.artist;
  return (artist || '').trim().toLowerCase();
}

/**
 * Tells whether a considerable share of the first albums in a list belongs to the same artist.
 * Albums with an unknown artist count towards the total but never as a match.
 */
export function hasDominantArtist(albums: Album[] | undefined): boolean {
  const albumsToCompare = (albums ?? []).slice(0, ALBUMS_TO_COMPARE);
  const knownArtists = albumsToCompare.map(getComparableArtist).filter(Boolean);
  const topArtistAlbums = max(Object.values(countBy(knownArtists))) ?? 0;

  return topArtistAlbums > 0 && topArtistAlbums / albumsToCompare.length >= DOMINANT_ARTIST_RATIO;
}
