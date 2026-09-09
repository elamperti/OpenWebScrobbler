import { expect, loginAs, mockApi, test } from '../support/test';

test.describe('Home (authenticated user)', () => {
  test('shows the user version of the home page', async ({ page }) => {
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');

    await page.goto('/');
    await expect(page.getByTestId('HomeUser')).toBeVisible();
  });
});
