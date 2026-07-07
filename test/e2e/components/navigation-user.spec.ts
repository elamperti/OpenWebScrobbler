import { expect, mockApi, test } from '../support/test';

test.describe('Navigation (authenticated user)', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page, 'user.php', 'api/v2/user/authenticated.json');
    await mockApi(page, 'settings.php', 'api/v2/settings/authenticated.json');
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

    test('triggers logout successfuly', async ({ page }) => {
      await mockApi(page, 'user.php', 'api/v2/user/visitor.json');
      await mockApi(page, 'settings.php', 'api/v2/settings/visitor.json', { status: 401 });
      await mockApi(page, 'logout.php', 'api/v2/logout/success.json', { method: 'POST' });

      const logout = page.waitForResponse((response) => response.url().includes('/api/v2/logout.php'));
      await page.getByTestId('UserDropdown-logout').click();
      await logout;

      await expect(page.getByTestId('UserDropdown-username')).not.toBeAttached();
    });
  });
});
