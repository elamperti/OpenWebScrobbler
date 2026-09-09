import { expect, loginAs, mockApi, openscrobblerApi, test } from '../support/test';

const savesSettings = (request) => request.url().includes('/api/settings') && request.method() === 'PATCH';

test.describe('Language preferences', () => {
  test.describe('for visitors', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/');
    });

    test('uses translations', async ({ page }) => {
      const about = page.getByTestId('HomeVisitor-about');
      await expect(about.locator('p').first()).toBeVisible();
      await expect(about).not.toContainText('about.description');
    });

    test('supports changing the language when not logged in', async ({ page }) => {
      await page.getByTestId('LanguageSelector').click();
      await page.locator('[data-lang="es"]').click();
      await page.getByTestId('Navigation-logo').click(); // HACK: forces re-render
      await expect(page.getByTestId('LanguageSelector')).toContainText('Idioma');
    });

    test('remembers the chosen language', async ({ page }) => {
      await page.getByTestId('LanguageSelector').click();
      await page.locator('[data-lang="es"]').click();
      await page.reload();
      await expect(page.getByTestId('LanguageSelector')).toContainText('Idioma');
    });
  });

  test.describe('for users', () => {
    test.beforeEach(async ({ page }) => {
      await loginAs(page);
      await mockApi(page, 'user', 'api/v4/user/authenticated.json');
      await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
      await mockApi(page, 'settings', 'api/v4/settings/saved.json', { method: 'PATCH' });
      await page.goto('/');
    });

    test('changes the language from the navigation menu', async ({ page }) => {
      const saveSettings = page.waitForRequest(savesSettings);

      await page.getByTestId('LanguageSelector').click();
      await page.locator('[data-lang="es"]').click();
      await page.getByTestId('Navigation-logo').click(); // HACK: forces re-render
      await expect(page.getByTestId('LanguageSelector')).toContainText('Idioma');
      await saveSettings;
    });

    test('remembers the chosen language', async ({ page }) => {
      // Note: this is while settings don't override it
      await page.route(openscrobblerApi('settings'), (route) => {
        if (route.request().method() !== 'GET') return route.fallback();
        return route.fulfill({ status: 418, json: {} });
      });

      await page.getByTestId('LanguageSelector').click();
      await page.locator('[data-lang="es"]').click();
      await page.reload();
      await expect(page.getByTestId('LanguageSelector')).toContainText('Idioma');
    });

    test('changes the language after saving settings', async ({ page }) => {
      await page.getByTestId('UserDropdown').click();
      await page.getByTestId('UserDropdown-settings').click();
      await page.getByTestId('SettingsModal-language').selectOption('es');
      await expect(page.getByTestId('LanguageSelector')).not.toContainText('Idioma');

      const saveSettings = page.waitForRequest(savesSettings);
      await page.getByTestId('SettingsModal-save').click();
      await saveSettings;

      await page.getByTestId('Navigation-logo').click(); // HACK: forces re-render
      await expect(page.getByTestId('LanguageSelector')).toContainText('Idioma');
    });

    // Codes with a region are sent exactly as the language list spells them.
    test('saves a regional language code unchanged', async ({ page }) => {
      await page.getByTestId('UserDropdown').click();
      await page.getByTestId('UserDropdown-settings').click();
      await page.getByTestId('SettingsModal-language').selectOption('pt-BR');

      const saveSettings = page.waitForRequest(savesSettings);
      await page.getByTestId('SettingsModal-save').click();
      const request = await saveSettings;

      expect(request.postDataJSON()).toEqual(expect.objectContaining({ lang: 'pt-BR' }));
    });
  });
});
