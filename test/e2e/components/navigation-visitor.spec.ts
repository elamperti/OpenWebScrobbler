import { expect, mockApi, test } from '../support/test';

test.describe('Navigation (visitor)', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page, 'user.php', 'api/v2/user/visitor.json');
    await mockApi(page, 'settings.php', 'api/v2/settings/visitor.json', { status: 401 });

    await page.goto('/');
  });

  test('shows the logo', async ({ page }) => {
    await expect(page.getByTestId('Navigation-logo')).toBeVisible();
  });

  test('links to login page', async ({ page }) => {
    await expect(page.getByTestId('NavigationItem-logIn').locator('a')).toHaveAttribute(
      'href',
      /^https:\/\/www.last.fm\/api\//
    );
  });
});
