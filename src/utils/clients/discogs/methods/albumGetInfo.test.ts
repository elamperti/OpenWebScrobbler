import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { albumGetInfo } from './albumGetInfo';

import type { DiscogsAlbum } from 'utils/types/album';

vi.mock('utils/clients/api/apiClient', () => ({
  openscrobblerAPI: { get: vi.fn().mockResolvedValue({ data: { album: { id: 1, title: 'Meteora', tracks: [] } } }) },
}));

describe('Discogs client: `albumGetInfo` method', () => {
  it('reads a bare id as a master', async () => {
    await albumGetInfo('1', ['queryKey']);

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/album/1', { params: { type: 'master' } });
  });

  it('reads a prefixed id as a release', async () => {
    await albumGetInfo('release-560656', ['queryKey']);

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/album/560656', { params: { type: 'release' } });
  });

  // Both forms are route parameters, so what comes back has to keep the id it was asked for.
  it('has the Discogs ID in the response', async () => {
    const response = await albumGetInfo('release-560656', ['queryKey']);

    expect((response.info as DiscogsAlbum).discogsId).toBe('release-560656');
  });
});
