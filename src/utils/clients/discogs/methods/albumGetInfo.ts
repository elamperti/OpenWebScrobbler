import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { parseDiscogsAlbumId } from '../discogsId';
import { albumGetInfoTransformer } from '../transformers/albumGetInfoResponse.transformer';
import { tracksTransformer } from '../transformers/tracksResponse.transformer';

import type { QueryKey } from '@tanstack/react-query';
import type { AlbumWithTracks } from 'utils/types/album';

export async function albumGetInfo(discogsId: string, queryKey: QueryKey): Promise<AlbumWithTracks> {
  const { id, type } = parseDiscogsAlbumId(discogsId);
  const { data } = await openscrobblerAPI.get(`/discogs/album/${id}`, {
    params: { type },
  });

  const album = data?.album;
  const info = albumGetInfoTransformer(album, discogsId, queryKey);

  return {
    info,
    tracks: tracksTransformer(album, {
      artist: info.artist,
      album: info.name,
      cover: info.cover,
    }),
  };
}
