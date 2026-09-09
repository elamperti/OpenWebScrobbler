import { prepareScrobbles } from './scrobble.transformer';

import type { Scrobble } from 'utils/types/scrobble';

describe('prepareScrobbles', () => {
  const mockDate = new Date('2025-05-17T12:00:00.000Z');

  it('transforms a single scrobble correctly', () => {
    const input: Partial<Scrobble>[] = [
      {
        artist: 'Olivia Rodrigo',
        title: 'good 4 u',
        album: 'SOUR',
        albumArtist: 'Hayley Williams',
        timestamp: mockDate,
      },
    ];

    expect(prepareScrobbles(input)).toEqual([
      {
        artist: 'Olivia Rodrigo',
        track: 'good 4 u',
        album: 'SOUR',
        albumArtist: 'Hayley Williams',
        timestamp: mockDate.toISOString(),
      },
    ]);
  });

  it('keeps the submitted order', () => {
    const input: Partial<Scrobble>[] = [
      {
        artist: 'Taylor Swift',
        title: 'I Know Places',
        album: '1989',
        albumArtist: 'Taylor Swift',
        timestamp: mockDate,
      },
      {
        artist: 'Mitski',
        title: 'Francis Forever',
        album: 'Bury Me at Makeout Creek',
        albumArtist: 'Mitski',
        timestamp: new Date(mockDate.getTime() + 1000), // 1 second later
      },
    ];

    expect(prepareScrobbles(input).map(({ track, timestamp }) => [track, timestamp])).toEqual([
      ['I Know Places', '2025-05-17T12:00:00.000Z'],
      ['Francis Forever', '2025-05-17T12:00:01.000Z'],
    ]);
  });

  // The API rejects an empty `album`, so an album-less scrobble must not carry the key at all.
  it('omits the optional fields instead of sending them empty', () => {
    const input: Partial<Scrobble>[] = [
      {
        artist: 'Olivia Rodrigo',
        title: 'good 4 u',
        album: '',
        albumArtist: '',
        timestamp: mockDate,
      },
    ];

    const [result] = prepareScrobbles(input);

    expect(result).not.toHaveProperty('album');
    expect(result).not.toHaveProperty('albumArtist');
    expect(result).toEqual({
      artist: 'Olivia Rodrigo',
      track: 'good 4 u',
      timestamp: mockDate.toISOString(),
    });
  });
});
