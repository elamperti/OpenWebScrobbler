import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { searchTopAlbums } from './searchTopAlbums';

vi.mock('utils/clients/api/apiClient', () => ({
  openscrobblerAPI: { get: vi.fn().mockResolvedValue({ data: { releases: [] } }) },
}));

describe('Discogs client: `searchTopAlbums` method', () => {
  it('calls the API with the given Discogs id', async () => {
    await searchTopAlbums('1');

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/artist/1/albums');
  });
});
