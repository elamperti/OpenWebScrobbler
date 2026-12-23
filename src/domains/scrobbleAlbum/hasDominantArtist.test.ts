import { hasDominantArtist } from './hasDominantArtist';

import { PROVIDER_DISCOGS, PROVIDER_LASTFM } from 'Constants';

import type { Album } from 'utils/types/album';

const lastfmAlbums = (artist: string, amount: number) =>
  Array.from({ length: amount }, () => ({ artist, name: 'Meteora', source: PROVIDER_LASTFM }) as Album);

const differentArtists = (amount: number) =>
  Array.from({ length: amount }, (_, i) => lastfmAlbums(`Meteora ${i}`, 1)[0]);

const discogsAlbums = (...titles: string[]) =>
  titles.map((name) => ({ artist: '', name, source: PROVIDER_DISCOGS }) as Album);

describe('hasDominantArtist', () => {
  it('detects a dominant artist at exactly 40% of the albums', () => {
    expect(hasDominantArtist([...lastfmAlbums('Linkin Park', 20), ...differentArtists(30)])).toBe(true);
  });

  it('rejects an artist below 40% of the albums', () => {
    expect(hasDominantArtist([...lastfmAlbums('Linkin Park', 19), ...differentArtists(31)])).toBe(false);
  });

  it('finds the dominant artist even if the first album belongs to another one', () => {
    expect(hasDominantArtist([...lastfmAlbums('SSIEGE', 1), ...lastfmAlbums('Linkin Park', 9)])).toBe(true);
  });

  it('considers only the first 50 albums', () => {
    expect(hasDominantArtist([...lastfmAlbums('Linkin Park', 20), ...differentArtists(80)])).toBe(true);
    expect(hasDominantArtist([...differentArtists(50), ...lastfmAlbums('Linkin Park', 50)])).toBe(false);
  });

  it('uses the available albums when there are fewer than 50', () => {
    expect(hasDominantArtist(lastfmAlbums('Linkin Park', 2))).toBe(true);
    expect(hasDominantArtist([...lastfmAlbums('Linkin Park', 1), ...differentArtists(2)])).toBe(false);
  });

  it('ignores case and surrounding spaces in artist names', () => {
    expect(
      hasDominantArtist([
        ...lastfmAlbums('Linkin Park', 1),
        ...lastfmAlbums(' LINKIN PARK ', 1),
        ...differentArtists(3),
      ])
    ).toBe(true);
  });

  it('returns false when there are no albums', () => {
    expect(hasDominantArtist([])).toBe(false);
    expect(hasDominantArtist(undefined)).toBe(false);
  });

  describe('with Discogs albums', () => {
    it('reads the artist from the album title', () => {
      expect(hasDominantArtist(discogsAlbums('Linkin Park - Meteora', 'Linkin Park - Lost Demos'))).toBe(true);
      expect(
        hasDominantArtist(discogsAlbums('Linkin Park - Meteora', 'Ssiege - Meteora', 'Savage Republic - Meteora'))
      ).toBe(false);
    });

    it('ignores Discogs suffixes in artist names', () => {
      expect(
        hasDominantArtist(discogsAlbums('Heatbeat - Meteora', 'Heatbeat (2) - Meteora', 'Heatbeat* - Meteora'))
      ).toBe(true);
    });

    it('does not group albums whose artist is unknown', () => {
      expect(hasDominantArtist(discogsAlbums('Meteora', 'Meteora', 'Meteora'))).toBe(false);
    });
  });
});
