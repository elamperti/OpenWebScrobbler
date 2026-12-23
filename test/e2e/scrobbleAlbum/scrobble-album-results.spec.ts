import { expect, fulfillWithFixture, loginAs, mockApi, mockLastfm, openscrobblerApi, test } from '../support/test';

test.describe('Scrobble album (SRP)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
  });

  test.describe('using Discogs', () => {
    test.beforeEach(async ({ page }) => {
      await page.route(openscrobblerApi('discogs/search', { type: 'artist' }), (route) =>
        fulfillWithFixture(route, 'api/v4/discogs/search.artists.meteora.json')
      );
      await page.route(openscrobblerApi('discogs/search', { type: 'master' }), (route) =>
        fulfillWithFixture(route, 'api/v4/discogs/search.albums.meteora.json')
      );

      await page.goto('/scrobble/album/search/Meteora?source=discogs');
    });

    test('lists all albums', async ({ page }) => {
      await expect(page.getByTestId('AlbumCard')).toHaveCount(49);
    });

    test('lists all artists', async ({ page }) => {
      await expect(page.getByTestId('ArtistCard')).toHaveCount(14);
    });

    test('spans the artists container across the whole screen in mobile', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await expect(page.getByTestId('ArtistCard').first()).toBeVisible();

      const box = await page.getByTestId('ArtistsAccordion').boundingBox();
      expect(box).toMatchObject({ x: 0, width: 375 });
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
      await page.getByTestId('ArtistsAccordion').getByRole('button').click();
      await expect(page.getByTestId('ArtistCard')).toHaveCount(12);
    });

    test('links albums to their corresponding last.fm URL', async ({ page }) => {
      await expect(page.getByTestId('AlbumCard').first().locator('..')).toHaveAttribute(
        'href',
        /https:\/\/www.last.fm\/music\/.*\/.*/
      );
    });

    test('links artists to their corresponding last.fm URL', async ({ page }) => {
      await page.getByTestId('ArtistsAccordion').getByRole('button').click();
      await expect(page.getByTestId('ArtistCard').first().locator('a').first()).toHaveAttribute(
        'href',
        /https:\/\/www.last.fm\/music\/.*/
      );
    });

    test('displays the correct data source in the breadcrumb', async ({ page }) => {
      await expect(page.getByTestId('AlbumBreadcrumb-provider')).toContainText('Last.fm');
    });
  });

  test('searches artists on demand when most albums belong to the same artist', async ({ page }) => {
    let artistSearches = 0;
    await page.route(openscrobblerApi('discogs/search', { type: 'artist' }), (route) => {
      artistSearches++;
      return fulfillWithFixture(route, 'api/v4/discogs/search.artists.meteora.json');
    });
    await page.route(openscrobblerApi('discogs/search', { type: 'master' }), (route) =>
      route.fulfill({
        json: {
          page: 1,
          totalPages: 1,
          results: ['Meteora', 'Hybrid Theory', 'Minutes To Midnight'].map((title, index) => ({
            id: index + 1,
            master_id: index + 1,
            type: 'master',
            title: `Linkin Park - ${title}`,
          })),
        },
      })
    );

    await page.goto('/scrobble/album/search/Linkin%20Park?source=discogs');

    const toggle = page.getByTestId('ArtistsAccordion').getByRole('button');
    await expect(page.getByTestId('AlbumCard')).toHaveCount(3);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(artistSearches).toBe(0);

    await toggle.click();
    await expect(page.getByTestId('ArtistCard')).toHaveCount(14);
    expect(artistSearches).toBe(1);
  });
});
