import { expect, loginAs, mockApi, mockLastfm, test } from '../support/test';

import type { Page } from '@playwright/test';

function friendScrobbles(page: Page) {
  return page.getByTestId('FriendScrobbles-ScrobbleList').getByTestId('ScrobbleItem');
}

test.describe('Scrobble user (results)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
    await mockApi(page, 'lastfm/scrobble', 'api/v4/lastfm/scrobble-success.json', { method: 'POST' });
  });

  test.describe('Private user', () => {
    test.skip('shows empty when profile is private', async () => {
      // Currently redirects to search, since lastfm replies with an error
    });
  });

  test.describe('Normal user', () => {
    test.beforeEach(async ({ page }) => {
      await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.elamperti.page1.json');
      await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.elamperti.page2.json', {
        params: { page: '2' },
      });
      await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.elamperti.page3.json', {
        params: { page: '3' },
      });

      await page.goto('/scrobble/user/elamperti');
      await expect(page.getByTestId('FriendScrobbles-ScrobbleList')).toBeAttached();
    });

    test('shows past scrobbles for a user', async ({ page }) => {
      await expect(page.getByTestId('FriendScrobbles-ScrobbleList')).toBeAttached();
      await expect(page.getByTestId('ScrobbleItem')).toHaveCount(50);
    });

    test('navigates to second page', async ({ page }) => {
      await expect(page.getByTestId('Paginator')).toBeAttached();

      const page2 = page.waitForResponse((response) => response.url().includes('page=2'));
      await page.getByTestId('Paginator').getByRole('button', { name: '2', exact: true }).click();
      await page2;

      await expect(page.getByTestId('ScrobbleItem')).toHaveCount(50);
    });

    test('resets scrobble button in list after changing pages', async ({ page }) => {
      await expect(friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"]')).toContainText('Scrobble');

      const scrobble = page.waitForResponse((response) => response.url().includes('/api/lastfm/scrobble'));
      await friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"]').click();
      await scrobble;
      await expect(friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"] svg')).toBeAttached();

      const page2 = page.waitForResponse((response) => response.url().includes('page=2'));
      await page.getByTestId('Paginator').getByRole('button', { name: '2', exact: true }).click();
      await page2;

      await expect(friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"]')).toContainText('Scrobble');
    });

    test('should disable scrobbling for a song after clicking the scrobble button', async ({ page }) => {
      await expect(friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"]')).toContainText('Scrobble');

      const scrobble = page.waitForResponse((response) => response.url().includes('/api/lastfm/scrobble'));
      await friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"]').click();
      await scrobble;

      await expect(friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"]')).toBeDisabled();
      await expect(friendScrobbles(page).first().locator('[data-cy="ScrobbleButton"] svg')).toBeAttached();
    });

    test('keeps a scrobbled song marked after refreshing with new tracks', async ({ page }) => {
      // Scope to the friend's list: the sidebar "Your history" list also renders
      // ScrobbleItems (scrobbling adds one there), so an unscoped selection would
      // count the wrong items. The list is rendered with flex-column-reverse, so
      // the visual top is the last DOM item; the second-to-last item is the
      // second song from the top.
      const items = friendScrobbles(page);
      const count = await items.count();

      const scrobble = page.waitForResponse((response) => response.url().includes('/api/lastfm/scrobble'));
      await items
        .nth(count - 2)
        .locator('[data-cy="ScrobbleButton"]')
        .click();
      await scrobble;

      // The updated fixture prepends two newer tracks, so the scrobbled song
      // moves down to the fourth position from the top.
      await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.elamperti.page1-updated.json');

      const refresh = page.waitForResponse((response) => response.url().includes('method=user.getRecentTracks'));
      await page.locator('button', { hasText: 'Refresh' }).first().click();
      await refresh;

      await expect(items).toHaveCount(50);
      const updatedCount = await items.count();
      const scrobbledButton = items.nth(updatedCount - 4).locator('[data-cy="ScrobbleButton"]');
      await expect(scrobbledButton).toBeAttached();
      await expect(scrobbledButton).toBeDisabled();
    });
  });
});
