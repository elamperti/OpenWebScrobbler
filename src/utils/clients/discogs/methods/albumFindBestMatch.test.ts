import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { albumFindBestMatch } from './albumFindBestMatch';

vi.mock('utils/clients/api/apiClient', () => ({
  openscrobblerAPI: { get: vi.fn() },
}));

const respondWith = (results: any[]) => (openscrobblerAPI.get as any).mockResolvedValue({ data: { results } });

describe('Discogs client: `albumFindBestMatch` method', () => {
  it('searches by artist and title rather than free text', async () => {
    respondWith([]);

    await albumFindBestMatch({ artist: 'Nick Drake', name: 'Pink Moon' });

    expect(openscrobblerAPI.get).toHaveBeenCalledWith('/discogs/search', {
      params: { type: 'album', artist: 'nick drake', title: 'pink moon' },
    });
  });

  it('resolves to the master when the best match has one', async () => {
    respondWith([{ id: 560656, master_id: 12345 }]);

    await expect(albumFindBestMatch({ artist: 'Nick Drake', name: 'Pink Moon' })).resolves.toBe('12345');
  });

  // An unprefixed release id would be read back as a master id, i.e. a different album.
  it('prefixes a release with no master so it resolves as one', async () => {
    respondWith([{ id: 560656, master_id: null }]);

    await expect(albumFindBestMatch({ artist: 'Nick Drake', name: 'Pink Moon' })).resolves.toBe('release-560656');
  });

  it('resolves to nothing when there are no matches', async () => {
    respondWith([]);

    await expect(albumFindBestMatch({ artist: 'Nick Drake', name: 'Pink Moon' })).resolves.toBeUndefined();
  });
});
