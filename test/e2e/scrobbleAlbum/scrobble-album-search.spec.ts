import { expect, fulfillWithFixture, loginAs, mockApi, mockLastfm, openscrobblerApi, test } from '../support/test';

test.describe('Scrobble album (search)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');

    await mockLastfm(page, 'artist.search', 'lastfm/artist/search.meteora.json');
    await mockLastfm(page, 'album.search', 'lastfm/album/search.meteora.json');

    await page.route(openscrobblerApi('discogs/search', { type: 'artist' }), (route) =>
      fulfillWithFixture(route, 'api/v4/discogs/search.artists.meteora.json')
    );
    await page.route(openscrobblerApi('discogs/search', { type: 'master' }), (route) =>
      fulfillWithFixture(route, 'api/v4/discogs/search.albums.meteora.json')
    );

    await page.goto('/scrobble/album');
    await expect(page.getByTestId('SearchForm-input')).toBeVisible();
  });

  test('shows a proper search form', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-input')).toBeVisible();
    await expect(page.getByTestId('SearchForm-submit')).toBeVisible();
    await expect(page.getByTestId('SearchForm-submit')).toBeDisabled();
  });

  test('allows autocomplete', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-input')).toHaveAttribute('autocomplete', 'on');
  });

  test('lists possible data sources in the button', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-dropdown')).toBeAttached();
    await page.getByTestId('SearchForm-input').fill('Hybrid Theory');
    await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();

    await page.getByTestId('SearchForm-dropdown-toggle').click();

    // Count the number of items in the dropdown menu
    await expect(page.getByTestId('SearchForm-dropdown-menu').locator('> *')).toHaveCount(2);
  });

  test.skip('focuses the search bar on load', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-input')).toBeFocused();
  });

  test('blocks an empty search query', async ({ page }) => {
    await page.getByTestId('SearchForm-input').fill('     ');
    await expect(page.getByTestId('SearchForm-submit')).toBeDisabled();
    await expect(page.getByTestId('SearchForm-input')).toHaveValue('     ');
  });

  test('allows spaces in search query', async ({ page }) => {
    await page.getByTestId('SearchForm-input').fill(' Abbey Road  ');
    await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();

    await page.getByTestId('SearchForm-submit').click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/scrobble/album/search/Abbey%20Road');
  });

  test.describe('using Discogs', () => {
    test('shows a switch to expand Discogs results', async ({ page }) => {
      await page.getByTestId('SearchForm-input').fill('Meteora');
      await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();

      await page.getByTestId('SearchForm-dropdown-toggle').click();
      await page.getByTestId('SearchForm-dropdown-menu').getByText('Discogs').click();
      await expect(page.getByTestId('ScrobbleAlbumSearch-include-releases')).toBeVisible();
    });

    test('navigates to the SRP when submitting the form', async ({ page }) => {
      await page.getByTestId('SearchForm-input').fill('Meteora');
      await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();

      await page.getByTestId('SearchForm-dropdown-toggle').click();
      await page.getByTestId('SearchForm-dropdown-menu').getByText('Discogs').click();

      await page.getByTestId('SearchForm-submit').click();
      await expect.poll(() => new URL(page.url()).pathname).toBe('/scrobble/album/search/Meteora');
    });
  });

  test.describe('using Last.fm', () => {
    test('hides Discogs switch when Lastfm is selected', async ({ page }) => {
      await page.getByTestId('SearchForm-input').fill('Meteora');
      await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();

      await page.getByTestId('SearchForm-dropdown-toggle').click();
      await page.getByTestId('SearchForm-dropdown-menu').getByText('Last.fm').click();
      await expect(page.getByTestId('ScrobbleAlbumSearch-include-releases')).not.toBeVisible();
    });

    test('navigates to the SRP when submitting the form', async ({ page }) => {
      await page.getByTestId('SearchForm-input').fill('Meteora');
      await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();

      await page.getByTestId('SearchForm-dropdown-toggle').click();
      await page.getByTestId('SearchForm-dropdown-menu').getByText('Last.fm').click();

      await page.getByTestId('SearchForm-submit').click();
      await expect.poll(() => new URL(page.url()).pathname).toBe('/scrobble/album/search/Meteora');
    });
  });
});
