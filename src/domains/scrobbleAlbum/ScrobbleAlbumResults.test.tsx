import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';

import * as discogs from 'utils/clients/discogs';
import * as lastfm from 'utils/clients/lastfm';

import { ScrobbleAlbumResults } from './ScrobbleAlbumResults';

import { PROVIDER_DISCOGS, PROVIDER_LASTFM } from 'Constants';

import type { Album } from 'utils/types/album';
import type { Artist } from 'utils/types/artist';

vi.mock('utils/clients/discogs', () => ({ albumSearch: vi.fn(), searchArtists: vi.fn() }));
vi.mock('utils/clients/lastfm', () => ({ albumSearch: vi.fn(), searchArtists: vi.fn() }));

const lastfmAlbum = (artist: string) => ({ artist, name: 'Meteora', source: PROVIDER_LASTFM }) as Album;
const similarAlbums = [lastfmAlbum('Linkin Park'), lastfmAlbum('Linkin Park')];
const mixedAlbums = [lastfmAlbum('Linkin Park'), lastfmAlbum('SSIEGE'), lastfmAlbum('Savage Republic')];
const artists = [{ name: 'Linkin Park', url: 'https://www.last.fm/music/Linkin+Park', avatar: null } as Artist];

function renderResults() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  let navigate: ReturnType<typeof useNavigate>;
  const NavigationProbe = () => {
    navigate = useNavigate();
    return null;
  };

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/search/Meteora?source=lastfm']}>
        <NavigationProbe />
        <Routes>
          <Route path="/search/:albumName" element={<ScrobbleAlbumResults />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return { navigateTo: (path: string) => act(async () => navigate(path)) };
}

const findToggle = () => screen.findByRole('button', { name: 'Artists' });

describe('ScrobbleAlbumResults', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(lastfm.searchArtists).mockResolvedValue(artists);
    vi.mocked(discogs.searchArtists).mockResolvedValue([]);
  });

  it('hides the artists container while albums load', async () => {
    vi.mocked(lastfm.albumSearch).mockReturnValue(new Promise(() => {}));
    renderResults();

    await waitFor(() => expect(lastfm.albumSearch).toHaveBeenCalled());
    expect(screen.queryByRole('button', { name: 'Artists' })).not.toBeInTheDocument();
    expect(lastfm.searchArtists).not.toHaveBeenCalled();
  });

  it('skips the artist search and collapses the container when an artist is dominant', async () => {
    vi.mocked(lastfm.albumSearch).mockResolvedValue(similarAlbums);
    renderResults();

    expect(await findToggle()).toHaveAttribute('aria-expanded', 'false');
    expect(lastfm.searchArtists).not.toHaveBeenCalled();
  });

  it('searches artists on demand, showing skeletons until they arrive', async () => {
    let resolveArtists: (value: Artist[]) => void;
    vi.mocked(lastfm.albumSearch).mockResolvedValue(similarAlbums);
    vi.mocked(lastfm.searchArtists).mockReturnValue(new Promise((resolve) => (resolveArtists = resolve)));
    renderResults();

    await userEvent.click(await findToggle());
    expect(await findToggle()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('ArtistList-skeleton')).toBeInTheDocument();
    expect(lastfm.searchArtists).toHaveBeenCalledWith('Meteora');

    await act(async () => resolveArtists(artists));
    expect(await screen.findByTestId('ArtistCard')).toHaveTextContent('Linkin Park');
    expect(screen.queryByTestId('ArtistList-skeleton')).not.toBeInTheDocument();
  });

  it('does not repeat the artist search when the container is reopened', async () => {
    vi.mocked(lastfm.albumSearch).mockResolvedValue(similarAlbums);
    renderResults();

    await userEvent.click(await findToggle());
    await screen.findByTestId('ArtistCard');
    await userEvent.click(await findToggle());
    expect(screen.queryByTestId('ArtistCard')).not.toBeInTheDocument();
    await userEvent.click(await findToggle());

    expect(await screen.findByTestId('ArtistCard')).toBeInTheDocument();
    expect(lastfm.searchArtists).toHaveBeenCalledTimes(1);
  });

  it('searches artists right away when albums belong to different artists', async () => {
    vi.mocked(lastfm.albumSearch).mockResolvedValue(mixedAlbums);
    renderResults();

    expect(await findToggle()).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByTestId('ArtistCard')).toBeInTheDocument();
  });

  it('searches artists when no albums are found', async () => {
    vi.mocked(lastfm.albumSearch).mockResolvedValue([]);
    renderResults();

    expect(await screen.findByTestId('ArtistCard')).toBeInTheDocument();
  });

  it('searches artists when the album search fails', async () => {
    vi.mocked(lastfm.albumSearch).mockRejectedValue(new Error('Service unavailable'));
    renderResults();

    expect(await screen.findByTestId('ArtistCard')).toBeInTheDocument();
  });

  it('decides again whether to expand the container when the search changes', async () => {
    vi.mocked(lastfm.albumSearch).mockImplementation(async (query) =>
      query === 'Meteora' ? mixedAlbums : similarAlbums
    );
    const { navigateTo } = renderResults();
    expect(await findToggle()).toHaveAttribute('aria-expanded', 'true');

    await navigateTo('/search/Hybrid Theory?source=lastfm');

    await waitFor(async () => expect(await findToggle()).toHaveAttribute('aria-expanded', 'false'));
    expect(lastfm.searchArtists).not.toHaveBeenCalledWith('Hybrid Theory');
  });

  it('detects the dominant artist in Discogs titles', async () => {
    vi.mocked(lastfm.albumSearch).mockResolvedValue(mixedAlbums);
    vi.mocked(discogs.albumSearch).mockResolvedValue(
      ['Linkin Park - Meteora', 'Linkin Park - Lost Demos'].map((name) => ({
        ...lastfmAlbum(''),
        name,
        source: PROVIDER_DISCOGS,
      }))
    );
    const { navigateTo } = renderResults();
    await findToggle();

    await navigateTo('/search/Meteora?source=discogs');

    await waitFor(async () => expect(await findToggle()).toHaveAttribute('aria-expanded', 'false'));
    expect(discogs.searchArtists).not.toHaveBeenCalled();
  });
});
