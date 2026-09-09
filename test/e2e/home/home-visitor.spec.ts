import { expect, test } from '../support/test';

test.describe('Home (visitor)', () => {
  test('shows the visitor version of the home page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('HomeVisitor')).toBeVisible();
  });

  test('shows a login link in navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('NavigationItem-logIn')).toBeVisible();
  });

  // Without a session there is nothing to ask the API about, and it could only answer 401.
  test('makes no API requests at all', async ({ page, apiCalls }) => {
    await page.goto('/');
    await expect(page.getByTestId('HomeVisitor')).toBeVisible();

    expect(apiCalls).toEqual([]);
  });
});
