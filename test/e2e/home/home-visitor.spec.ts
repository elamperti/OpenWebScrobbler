import { expect, mockApi, test } from '../support/test';

test.describe('Home (visitor)', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page, 'user.php', 'api/v2/user/visitor.json');
    await page.goto('/');
  });

  test('shows the visitor version of the home page', async ({ page }) => {
    await expect(page.getByTestId('HomeVisitor')).toBeVisible();
  });

  test('shows a login link in navigation', async ({ page }) => {
    await expect(page.getByTestId('NavigationItem-logIn')).toBeVisible();
  });
});
