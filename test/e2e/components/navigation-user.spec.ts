import { expect, loginAs, mockApi, test } from '../support/test';

// 1x1 transparent PNG
const AVATAR_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

test.describe('Navigation (authenticated user)', () => {
  test.beforeEach(async ({ page }) => {
    // External requests are aborted by default, which makes Avatar fall back to its icon
    await page.route('https://lastfm.freetls.fastly.net/**', (route) =>
      route.fulfill({ status: 200, contentType: 'image/png', body: AVATAR_PNG })
    );
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
    await page.goto('/');
  });

  test('has a link to scrobble songs', async ({ page }) => {
    await expect(page.getByTestId('NavigationItem-song')).toBeVisible();
  });

  test('has a link to scrobble albums', async ({ page }) => {
    await expect(page.getByTestId('NavigationItem-album')).toBeVisible();
  });

  test('has a link to scrobble from users', async ({ page }) => {
    await expect(page.getByTestId('NavigationItem-otherUser')).toBeVisible();
  });

  test('displays the logged in user along with its avatar', async ({ page }) => {
    await expect(page.getByTestId('UserDropdown-username')).toContainText('cypress');
    await expect(page.getByTestId('UserDropdown').locator('.avatar img')).toHaveAttribute('src', /\.png/);
  });

  test.describe('User dropdown menu', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByTestId('UserDropdown').click();
    });

    test('links to the last.fm profile', async ({ page }) => {
      await expect(page.getByTestId('UserDropdown-profileLink')).toHaveAttribute(
        'href',
        'https://www.last.fm/user/cypress'
      );
    });

    test('opens the settings window', async ({ page }) => {
      await expect(page.getByTestId('SettingsModal')).not.toBeVisible();
      await page.getByTestId('UserDropdown-settings').click();
      await expect(page.getByTestId('SettingsModal')).toBeVisible();
    });

    // Logging out is entirely local now, so there is no response to wait on:
    // what matters is that nothing about the session is left behind.
    test('triggers logout successfuly', async ({ page }) => {
      await page.getByTestId('UserDropdown-logout').click();

      await expect(page.getByTestId('UserDropdown-username')).not.toBeAttached();
      await expect(page.getByTestId('NavigationItem-logIn')).toBeVisible();

      const leftovers = await page.evaluate(() =>
        ['token', 'user', 'userProfile', 'hashedUID'].filter((key) => window.localStorage.getItem(key) !== null)
      );
      expect(leftovers).toEqual([]);
    });
  });
});
