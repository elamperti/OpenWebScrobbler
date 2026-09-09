import { expect, expectPathname, loginAs, mockApi, mockLastfm, test } from '../support/test';

test.describe('Scrobble user (search)', () => {
  test.beforeEach(async ({ page }) => {
    await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.chairmandore.json');
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');

    await page.goto('/scrobble/user');
    await expect(page.getByTestId('SearchForm-input')).toBeVisible();
  });

  test('shows a proper search form', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-input')).toBeVisible();
    await expect(page.getByTestId('SearchForm-submit')).toBeVisible();
    await expect(page.getByTestId('SearchForm-submit')).toBeDisabled();
  });

  test('disallows autocomplete', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-input')).toHaveAttribute('autocomplete', 'off');
  });

  test("doesn't allow searching for invalid users", async ({ page }) => {
    await page.getByTestId('SearchForm-input').fill('1111');
    await expect(page.getByTestId('SearchForm-submit')).toBeDisabled();

    await page.getByTestId('SearchForm-input').clear();
    await page.getByTestId('SearchForm-input').fill('_abc');
    await expect(page.getByTestId('SearchForm-submit')).toBeDisabled();
  });

  test('enables the search button after a username is entered', async ({ page }) => {
    await expect(page.getByTestId('SearchForm-submit')).toBeDisabled();
    await page.getByTestId('SearchForm-input').fill('chairmandore');
    await expect(page.getByTestId('SearchForm-submit')).toBeEnabled();
  });

  test('navigates to a user SRP when the search button is clicked', async ({ page }) => {
    await page.getByTestId('SearchForm-input').fill('chairmandore');
    await page.getByTestId('SearchForm-submit').click();

    await expectPathname(page, '/scrobble/user/chairmandore');
  });

  test('navigates to a user SRP when enter key is pressed', async ({ page }) => {
    await page.getByTestId('SearchForm-input').fill('chairmandore');
    await page.getByTestId('SearchForm-input').press('Enter');

    await expectPathname(page, '/scrobble/user/chairmandore');
  });

  test("doesn't show an empty list of recent users", async ({ page }) => {
    // shouldn't find the recent users list
    await expect(page.getByTestId('RecentUsers-list')).not.toBeAttached();
  });

  test('remembers a recently searched user', async ({ page }) => {
    const recentTracks = page.waitForResponse((response) => response.url().includes('method=user.getRecentTracks'));
    await page.getByTestId('SearchForm-input').fill('chairmandore');
    await page.getByTestId('SearchForm-submit').click();
    await recentTracks;

    await expect(page.locator('.UserCard-container + .ScrobbleList-container')).toBeAttached();
    // The recent user is persisted in an effect after both profile queries
    // succeed; wait for it before navigating away
    await page.waitForFunction(() => (window.localStorage.getItem('recentUsers') ?? '').includes('chairmandore'));
    await page.goBack();
    await expectPathname(page, '/scrobble/user');

    await expect(page.getByTestId('RecentUsers-list')).toBeAttached();
    await expect(page.getByTestId('RecentUsers-list').locator('> li').first()).toHaveText('chairmandore');
  });

  test('returns back to search when the user is not found (search form)', async ({ page }) => {
    await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.invalid.json', { status: 404 });

    const invalidRecentTracks = page.waitForResponse((response) =>
      response.url().includes('method=user.getRecentTracks')
    );
    await page.getByTestId('SearchForm-input').fill('invalidUser');
    await page.getByTestId('SearchForm-submit').click();
    await invalidRecentTracks;

    await expectPathname(page, '/scrobble/user');
    await expect(page.getByTestId('SearchForm-input')).toHaveValue('invalidUser');
    await expect(page.getByTestId('SearchForm-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('SongForm-invalid-feedback')).toHaveText('User not found');
  });

  test('returns back to search when the user is not found (user view)', async ({ page }) => {
    const recentTracks = page.waitForResponse((response) => response.url().includes('method=user.getRecentTracks'));
    await page.goto('/scrobble/user/chairmandore');
    await recentTracks;

    await mockLastfm(page, 'user.getRecentTracks', 'lastfm/user/getRecentTracks.invalid.json', { status: 404 });

    const invalidRecentTracks = page.waitForResponse(
      (response) => response.url().includes('method=user.getRecentTracks') && response.status() === 404
    );
    await page.getByTestId('SearchForm-input').fill('invalidUser');
    await page.getByTestId('SearchForm-input').press('Enter');
    await invalidRecentTracks;

    await expectPathname(page, '/scrobble/user');
    await expect(page.getByTestId('SearchForm-input')).toHaveValue('invalidUser');
    await expect(page.getByTestId('SearchForm-input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('SongForm-invalid-feedback')).toHaveText('User not found');
  });
});
