import { expect, mockApi, test } from '../support/test';

test.describe('Home (authenticated user)', () => {
  test('shows the user version of the home page', async ({ page }) => {
    await mockApi(page, 'user.php', 'api/v2/user/authenticated.json');
    await mockApi(page, 'settings.php', 'api/v2/settings/authenticated.json');

    await page.goto('/');
    await expect(page.getByTestId('HomeUser')).toBeVisible();
  });
});
