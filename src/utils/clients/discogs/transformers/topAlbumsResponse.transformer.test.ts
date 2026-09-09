import { topAlbumsTransformer } from './topAlbumsResponse.transformer';

import { PROVIDER_DISCOGS } from 'Constants';

describe('Discogs transformer: top albums', () => {
  it('formats the results', () => {
    const results = topAlbumsTransformer([
      {
        id: '1',
        master_id: '1',
        artist: 'artist',
        type: 'master',
        title: 'title',
        year: '2022',
        resource_url: 'https://example.com/resource',
        thumb: 'https://example.com/thumb',
        cover_image: 'https://example.com/cover',
      },
    ]);

    expect(results).toEqual([
      {
        artist: 'artist',
        cover: {
          lg: 'https://example.com/cover',
          sm: 'https://example.com/thumb',
        },
        coverSizes: {
          lg: 500,
          sm: 150,
        },
        url: 'https://example.com/resource',
        name: 'title',
        discogsId: '1',
        releasedate: '2022',
        source: PROVIDER_DISCOGS,
      },
    ]);
  });

  it('sanitizes artist name', () => {
    const results = topAlbumsTransformer([
      {
        master_id: '1',
        artist: 'artist (9999)',
        type: 'master',
        title: 'title',
        year: '2022',
        resource_url: 'https://example.com/resource',
        thumb: 'https://example.com/thumb',
        cover_image: 'https://example.com/cover',
      },
    ]);

    expect(results).toEqual([
      expect.objectContaining({
        artist: 'artist',
      }),
    ]);
  });

  it('uses the album id in absence of master_id', () => {
    const results = topAlbumsTransformer([
      {
        id: '2',
        artist: 'artist',
        type: 'master',
        title: 'title',
        year: '2022',
        resource_url: 'https://example.com/resource',
        thumb: 'https://example.com/thumb',
        cover_image: 'https://example.com/cover',
      },
    ]);

    expect(results).toEqual([
      expect.objectContaining({
        discogsId: '2',
      }),
    ]);
  });

  // A release on this endpoint has no master to point at, so it keeps its own id.
  it('sets `discogsId` based on the album type', () => {
    const results = topAlbumsTransformer([
      {
        id: '1',
        master_id: null,
        artist: 'artist',
        type: 'release',
        title: 'title',
        year: '2022',
        resource_url: 'https://example.com/resource',
        thumb: 'https://example.com/thumb',
        cover_image: 'https://example.com/cover',
      },
    ]);

    expect(results).toEqual([
      expect.objectContaining({
        discogsId: 'release-1',
      }),
    ]);
  });

  it('keeps the small cover when there is no large one', () => {
    const results = topAlbumsTransformer([
      {
        id: '1',
        master_id: '1',
        artist: 'artist',
        type: 'master',
        title: 'title',
        thumb: 'https://example.com/thumb',
        cover_image: null,
      },
    ]);

    expect(results[0].cover).toEqual({ sm: 'https://example.com/thumb', lg: '' });
  });

  it('filters out releases with no artist or discogsId', () => {
    const results = topAlbumsTransformer([
      {
        master_id: '',
        artist: '',
        type: 'master',
        title: 'title',
        year: '2022',
      },
    ]);

    expect(results.length).toBe(0);
  });
});
