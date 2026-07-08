import type { AlbumCover } from 'utils/types/album';

type LastFmImage = { size?: string; '#text': string };

/**
 * Maps a last.fm image array to an AlbumCover. Sparse arrays (fewer than the
 * usual four sizes) fall back to the smallest image only.
 */
export function coverTransformer(images?: LastFmImage[]): AlbumCover | null {
  if (!images || images.length === 0) return null;

  if (images.length < 4) {
    return { sm: images[0]?.['#text'] } as AlbumCover;
  }

  return {
    sm: images[2]?.['#text'],
    lg: images[3]?.['#text'],
  };
}
