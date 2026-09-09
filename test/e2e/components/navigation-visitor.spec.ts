import { expect, test } from '../support/test';

test.describe('Navigation (visitor)', () => {
  test.beforeEach(async ({ page }) => {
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
