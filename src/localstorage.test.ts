import { loadFromLocalStorage, loadScrobbleHistory, saveScrobbleHistory, saveToLocalStorage } from './localstorage';

import type { Scrobble } from 'utils/types/scrobble';

function buildScrobble(overrides: Partial<Scrobble> = {}): Scrobble {
  return {
    id: '1',
    trackNumber: 1,
    artist: 'Fleetwood Mac',
    title: 'Dreams',
    album: 'Rumours',
    albumArtist: 'Fleetwood Mac',
    duration: 257,
    status: 'success',
    timestamp: new Date('2026-07-05T14:32:00.000Z'),
    ...overrides,
  };
}

// Not every test environment provides localStorage; a Map-backed stub keeps
// these tests deterministic.
function createLocalStorageStub(): Storage {
  const entries = new Map<string, string>();
  return {
    get length() {
      return entries.size;
    },
    clear: () => entries.clear(),
    getItem: (key: string) => entries.get(key) ?? null,
    key: (index: number) => [...entries.keys()][index] ?? null,
    removeItem: (key: string) => {
      entries.delete(key);
    },
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  };
}

describe('localstorage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createLocalStorageStub());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves and loads values by key', () => {
    saveToLocalStorage('someKey', 'someValue');

    expect(loadFromLocalStorage('someKey')).toBe('someValue');
    expect(loadFromLocalStorage('anotherKey')).toBeNull();
  });

  describe('scrobble history', () => {
    it('round-trips the list, reviving timestamps as Dates', () => {
      saveScrobbleHistory([buildScrobble()]);

      const { list } = loadScrobbleHistory();

      expect(list).toHaveLength(1);
      expect(list[0].timestamp).toBeInstanceOf(Date);
      expect(list[0].timestamp).toEqual(new Date('2026-07-05T14:32:00.000Z'));
    });

    it('drops queued and pending scrobbles when saving', () => {
      saveScrobbleHistory([
        buildScrobble({ id: '1' }),
        buildScrobble({ id: '2', status: 'queued' }),
        buildScrobble({ id: '3', status: 'pending' }),
      ]);

      expect(loadScrobbleHistory().list.map(({ id }) => id)).toEqual(['1']);
    });

    it('caps the persisted list at 100 scrobbles', () => {
      saveScrobbleHistory(Array.from({ length: 120 }, (_, i) => buildScrobble({ id: `${i}` })));

      const { list } = loadScrobbleHistory();

      expect(list).toHaveLength(100);
      expect(list[0].id).toBe('20'); // oldest entries are dropped first
    });

    it('returns an empty history when nothing is stored or the data is corrupt', () => {
      expect(loadScrobbleHistory().list).toEqual([]);

      localStorage.setItem('scrobbleHistory', 'not-json{');
      expect(loadScrobbleHistory().list).toEqual([]);
    });

    it('migrates the legacy Redux blob once and removes it', () => {
      localStorage.setItem(
        'state',
        JSON.stringify({
          scrobbles: {
            countNewScrobbles: false,
            unreadCount: 5,
            list: [buildScrobble({ id: 'legacy' }), buildScrobble({ id: 'in-flight', status: 'pending' })],
          },
        })
      );

      const { list, unreadCount } = loadScrobbleHistory();

      expect(list.map(({ id }) => id)).toEqual(['legacy']);
      expect(list[0].timestamp).toBeInstanceOf(Date);
      expect(unreadCount).toBe(0); // the stale unread badge is not resurrected
      expect(localStorage.getItem('state')).toBeNull();
      expect(localStorage.getItem('scrobbleHistory')).not.toBeNull();
    });
  });
});
