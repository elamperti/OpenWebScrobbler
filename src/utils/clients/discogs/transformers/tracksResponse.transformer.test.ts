import { _parsePosition, tracksTransformer } from './tracksResponse.transformer';

vi.mock('shortid', async () => {
  return {
    default: {
      generate: () => 'fakeShortId',
    },
  };
});

describe('Discogs transformer: disc and track (_parsePosition())', () => {
  it.each([
    // position, disc, trackNumber
    ['A13', 'A', '13'], // vinyl side A, track 13
    ['X1', 'X', '1'], // two-sided vinyl, side X
    ['1-5', '1', '5'], // disc 1, track 5
    ['2-03', '2', '03'], // disc 2, track 3 (zero-padded preserved)
    ['CD1-1', 'CD1', '1'], // labelled disc
  ])('splits "%s" into disc "%s" and track "%s"', (position, disc, trackNumber) => {
    expect(_parsePosition(position)).toEqual({ disc, trackNumber });
  });

  it.each([
    // position with no disc/side prefix
    ['01', '01'],
    ['5', '5'],
  ])('reports no disc for "%s"', (position, trackNumber) => {
    expect(_parsePosition(position)).toEqual({ disc: undefined, trackNumber });
  });

  it.each([
    // roman numerals (no trailing digits) are returned untouched as the track number
    ['VIII'],
    ['IX'],
    ['A'],
  ])('keeps "%s" as the track number when there are no digits', (position) => {
    expect(_parsePosition(position)).toEqual({ trackNumber: position });
  });

  it('handles an empty position', () => {
    expect(_parsePosition('')).toEqual({ trackNumber: '' });
  });
});

describe('Discogs transformer: tracks response', () => {
  it('returns an empty array with empty tracklist in the response', () => {
    expect(tracksTransformer({ data: {} })).toEqual([]);
  });

  it('only includes proper tracks', () => {
    const results = tracksTransformer({
      data: {
        tracklist: [
          {
            // Should be skipped. Example: https://www.discogs.com/release/25468933-Bo-Burnham-Inside
            type_: 'heading',
          },
          {
            // Should be included. It's the most common type used in Discogs.
            type_: 'track',
            title: 'Bohemian Rhapsody',
          },
          {
            // Should be included. Example: https://www.discogs.com/master/33161-Green-Day-American-Idiot
            type_: 'index',
            title: 'Jesus Of Suburbia',
          },
          {
            // Should be skipped and kept away from your turntable.
            type_: 'banana',
          },
        ],
      },
    });

    expect(results).toHaveLength(2);
    expect(results.find(({ title }) => title === 'Bohemian Rhapsody')).toBeTruthy();
    expect(results.find(({ title }) => title === 'Jesus Of Suburbia')).toBeTruthy();
  });

  it('formats the tracks', () => {
    const results = tracksTransformer(
      {
        data: {
          tracklist: [
            {
              type_: 'track',
              title: 'track',
              duration: '4:19',
            },
          ],
        },
      },
      {
        album: 'album',
        artist: 'artist',
      }
    );

    expect(results).toEqual([
      {
        artist: 'artist',
        albumArtist: 'artist',
        title: 'track',
        album: 'album',
        duration: 259,
        id: 'fakeShortId',
        cover: null,
        trackNumber: null,
      },
    ]);
  });

  it('includes tracks of type index', () => {
    const results = tracksTransformer(
      {
        data: {
          tracklist: [
            {
              position: '',
              type_: 'index',
              title: 'Jesus Of Suburbia',
              duration: '9:08',
              sub_tracks: [
                {
                  position: '2.I',
                  type_: 'track',
                  title: 'Jesus Of Suburbia',
                  duration: '',
                },
                {
                  position: '2.II',
                  type_: 'track',
                  title: 'City Of The Damned',
                  duration: '',
                },
                {
                  position: '2.III',
                  type_: 'track',
                  title: "I Don't Care",
                  duration: '',
                },
                {
                  position: '2.IV',
                  type_: 'track',
                  title: 'Dearly Beloved',
                  duration: '',
                },
                {
                  position: '2.V',
                  type_: 'track',
                  title: 'Tales Of Another Broken Home',
                  duration: '',
                },
              ],
            },
          ],
        },
      },
      {
        album: 'album',
        artist: 'artist',
        cover: {
          sm: 'https://example.com/sm.jpg',
          lg: 'https://example.com/lg.jpg',
        },
      }
    );

    expect(results.length).toBe(1);
  });

  it('adds the cover of the album to the tracks', () => {
    const results = tracksTransformer(
      {
        data: {
          tracklist: [
            {
              type_: 'track',
              title: 'track',
              duration: '4:19',
            },
          ],
        },
      },
      {
        album: 'album',
        artist: 'artist',
        cover: {
          sm: 'https://example.com/sm.jpg',
          lg: 'https://example.com/lg.jpg',
        },
      }
    );

    expect(results).toEqual([
      expect.objectContaining({
        cover: {
          sm: 'https://example.com/sm.jpg',
          lg: 'https://example.com/lg.jpg',
        },
      }),
    ]);
  });

  it('sanitizes artist name', () => {
    const results = tracksTransformer(
      {
        data: {
          tracklist: [
            {
              type_: 'track',
              title: 'track',
              duration: '4:19',
            },
          ],
        },
      },
      {
        album: 'album',
        artist: 'artist (9992)',
      }
    );

    expect(results).toEqual([
      expect.objectContaining({
        artist: 'artist',
      }),
    ]);
  });

  it('uses the track artist if present', () => {
    const results = tracksTransformer(
      {
        data: {
          tracklist: [
            {
              type_: 'track',
              artists: [
                {
                  name: 'someone else (1)',
                },
                {
                  name: 'secondary artist',
                },
              ],
              title: 'track',
              duration: '4:19',
            },
          ],
        },
      },
      {
        album: 'album',
        artist: 'Various',
      }
    );

    expect(results).toEqual([
      expect.objectContaining({
        artist: 'someone else',
        albumArtist: 'Various',
      }),
    ]);
  });
});
