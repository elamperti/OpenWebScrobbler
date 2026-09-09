import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { albumSearch } from './albumSearch';

vi.mock('utils/clients/api/apiClient', () => ({
  openscrobblerAPI: { get: vi.fn().mockResolvedValue({ data: { results: [] } }) },
}));

describe('Discogs client: `albumSearch` method', () => {
  it('calls the API with the given search term', async () => {
    await albumSearch('search-term');

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/search', {
      params: {
        q: 'search-term',
        type: 'master',
      },
    });
  });

  it('ignores the case of the search term', async () => {
    await albumSearch('SEARCH-term');

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/search', {
      params: expect.objectContaining({
        q: 'search-term',
      }),
    });
  });

  // Masters return one row per album; the toggle asks for one row per pressing.
  it('searches individual pressings when releases are included', async () => {
    await albumSearch('SEARCH-term', true);

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/search', {
      params: expect.objectContaining({
        type: 'album',
      }),
    });
  });
});
