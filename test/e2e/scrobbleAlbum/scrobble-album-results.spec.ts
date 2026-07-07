import { discogsApi, expect, fulfillWithFixture, mockApi, mockLastfm, test } from '../support/test';

test.describe('Scrobble album (SRP)', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page, 'user.php', 'api/v2/user/authenticated.json');
    await mockApi(page, 'settings.php', 'api/v2/settings/authenticated.json');
  });

  test.describe('using Discogs', () => {
    test.beforeEach(async ({ page }) => {
      await page.route(discogsApi('artist.search', { type: 'artist' }), (route) =>
        fulfillWithFixture(route, 'api/v2/discogs/artist.search.meteora.json')
      );
      await page.route(discogsApi('album.search', { type: 'master' }), (route) =>
        fulfillWithFixture(route, 'api/v2/discogs/album.search.meteora.json')
      );

      await page.goto('/scrobble/album/search/Meteora?source=discogs');
    });

    test('lists all albums', async ({ page }) => {
      await expect(page.getByTestId('AlbumCard')).toHaveCount(49);
    });

    test('lists all artists', async ({ page }) => {
      await expect(page.getByTestId('ArtistCard')).toHaveCount(14);
    });

    test('links albums to their corresponding Discogs URL', async ({ page }) => {
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.discogs.com\/master\/.*/
      );
    });

    test('links artists to their corresponding Discogs URL', async ({ page }) => {
      await expect(page.getByTestId('ArtistCard').first().locator('a').first()).toHaveAttribute(
        'href',
        /https:\/\/www.discogs.com\/artist\/\d+-.*/
      );
    });

    test('displays the correct data source in the breadcrumb', async ({ page }) => {
      await expect(page.getByTestId('AlbumBreadcrumb-provider')).toContainText('Discogs');
    });
  });

  test.describe('using Last.fm', () => {
    test.beforeEach(async ({ page }) => {
      await mockLastfm(page, 'artist.search', 'lastfm/artist/search.meteora.json');
      await mockLastfm(page, 'album.search', 'lastfm/album/search.meteora.json');

      await page.goto('/scrobble/album/search/Meteora?source=lastfm');
    });

    test('lists all albums', async ({ page }) => {
      await expect(page.getByTestId('AlbumCard')).toHaveCount(50);
    });

    test('lists all artists', async ({ page }) => {
      await expect(page.getByTestId('ArtistCard')).toHaveCount(12);
    });

    test('links albums to their corresponding last.fm URL', async ({ page }) => {
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.last.fm\/music\/.*\/.*/
      );
    });

    test('links artists to their corresponding last.fm URL', async ({ page }) => {
      await expect(page.getByTestId('ArtistCard').first().locator('a').first()).toHaveAttribute(
        'href',
        /https:\/\/www.last.fm\/music\/.*/
      );
    });

    test('displays the correct data source in the breadcrumb', async ({ page }) => {
      await expect(page.getByTestId('AlbumBreadcrumb-provider')).toContainText('Last.fm');
    });
  });
});
