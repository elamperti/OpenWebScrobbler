import { expect, fulfillWithFixture, loginAs, mockApi, mockLastfm, openscrobblerApi, test } from '../support/test';

test.describe('Scrobble album data source (SRP)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');

    // set up both searches to test switching

    await page.route(openscrobblerApi('discogs/search', { type: 'artist' }), (route) =>
      fulfillWithFixture(route, 'api/v4/discogs/search.artists.meteora.json')
    );
    await page.route(openscrobblerApi('discogs/search', { type: 'master' }), (route) =>
      fulfillWithFixture(route, 'api/v4/discogs/search.albums.meteora.json')
    );
    await page.route(
      (url) => url.pathname.startsWith('/api/discogs/album/'),
      (route) => fulfillWithFixture(route, 'api/v4/discogs/album.meteora.json')
    );

    await mockLastfm(page, 'artist.search', 'lastfm/artist/search.meteora.json');
    await mockLastfm(page, 'album.search', 'lastfm/album/search.meteora.json');
  });

  test.describe('using Discogs', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/scrobble/album/search/Meteora?source=discogs');
    });

    test('displays dropdown for data sources', async ({ page }) => {
      await expect(page.getByTestId('DataSourceDropdown-toggle')).toBeAttached();
      await page.getByTestId('DataSourceDropdown-toggle').click();
      await expect(page.getByTestId('DataSourceDropdown-menu').locator('> *')).toHaveCount(2);
      // check active item matches data source
      await expect(page.getByTestId('DataSourceDropdown-item-discogs')).toHaveClass(/font-bold/);
    });

    test('switches data source to Last.fm', async ({ page }) => {
      // check initial Discogs results
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.discogs.com\/master\/.*/
      );

      await page.getByTestId('DataSourceDropdown-toggle').click();
      await page.getByTestId('DataSourceDropdown-item-lastfm').click();

      // check Last.fm results
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.last.fm\/music\/.*\/.*/
      );
    });

    test('displays static data source on album view', async ({ page }) => {
      await page.getByTestId('AlbumCard').first().click();

      await expect.poll(() => new URL(page.url()).pathname).toMatch(/scrobble\/album\/view/);

      await expect(page.getByTestId('DataSourceDropdown-toggle')).not.toBeAttached();
      await expect(page.getByTestId('AlbumBreadcrumb-provider')).toHaveText('Discogs');
    });
  });

  test.describe('using Last.fm', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/scrobble/album/search/Meteora?source=lastfm');
    });

    test('displays dropdown for data sources', async ({ page }) => {
      await expect(page.getByTestId('DataSourceDropdown-toggle')).toBeAttached();
      await page.getByTestId('DataSourceDropdown-toggle').click();
      await expect(page.getByTestId('DataSourceDropdown-menu').locator('> *')).toHaveCount(2);
      // check active item matches data source
      await expect(page.getByTestId('DataSourceDropdown-item-lastfm')).toHaveClass(/font-bold/);
    });

    test('switches data source to Discogs', async ({ page }) => {
      // check initial Last.fm results
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.last.fm\/music\/.*\/.*/
      );

      await page.getByTestId('DataSourceDropdown-toggle').click();
      await page.getByTestId('DataSourceDropdown-item-discogs').click();

      // check Discogs results
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.discogs.com\/master\/.*/
      );
    });

    test('displays static data source on album view', async ({ page }) => {
      await page.getByTestId('AlbumCard').first().click();

      await expect.poll(() => new URL(page.url()).pathname).toMatch(/scrobble\/album\/view/);

      await expect(page.getByTestId('DataSourceDropdown-toggle')).not.toBeAttached();
      await expect(page.getByTestId('AlbumBreadcrumb-provider')).toHaveText('Last.fm');
    });
  });
});
