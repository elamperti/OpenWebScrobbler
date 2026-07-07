import type { QueryKey } from '@tanstack/react-query';
import type { Provider } from 'Constants';

type AlbumCoverSizeSteps = 'sm' | 'lg';

export type AlbumCover = Record<AlbumCoverSizeSteps, string>;

export type AlbumCoverSizes = Record<AlbumCoverSizeSteps, number>;

export type BaseAlbum = {
  artist: string;
  cover: AlbumCover | null;
  coverSizes: AlbumCoverSizes;
  name: string;
  releasedate?: string;
  source: Provider;
  trackCount?: number;
  url?: string;
  queryKey?: QueryKey;
};

export type LastFmAlbum = BaseAlbum & {
  source: 'lastfm';
  mbid: string;
};

export type DiscogsAlbum = BaseAlbum & {
  source: 'discogs';
  discogsId: string;
  artistId: string | null;
};

export type Album = DiscogsAlbum | LastFmAlbum;

export type AlbumWithTracks = {
  info: Album;
  tracks: Track[];
};
