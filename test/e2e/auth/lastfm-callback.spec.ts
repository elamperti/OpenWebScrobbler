import {
  expect,
  expectPathname,
  fulfillWithFixture,
  gate,
  loginAs,
  mockApi,
  openscrobblerApi,
  test,
} from '../support/test';

import type { Page } from '@playwright/test';

const CALLBACK_URL = '/lastfm/callback/?token=s3CM7rzuQKurE0U_Enq_3RHTYrm7XyyT';
const requestDelay = 100;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function progressItem(page: Page, text: string) {
  return page.getByTestId('ProgressItem').filter({ hasText: text });
}

test.describe('Authentication', () => {
  test.describe('Visitor (happy path)', () => {
    // A visitor holds no token, so the profile is only ever requested once the
    // login call has returned one.
    test.beforeEach(async ({ page }) => {
      await page.route(openscrobblerApi('auth/login'), async (route) => {
        await delay(requestDelay);
        await fulfillWithFixture(route, 'api/v4/auth/login-success.json');
      });

      await page.route(openscrobblerApi('user'), async (route) => {
        await delay(requestDelay);
        await fulfillWithFixture(route, 'api/v4/user/authenticated.json');
      });

      await page.route(openscrobblerApi('settings'), async (route) => {
        await delay(requestDelay);
        await fulfillWithFixture(route, 'api/v4/settings/authenticated.json');
      });
    });

    test('hides the login link and user menu in navigation', async ({ page }) => {
      await page.goto(CALLBACK_URL);
      await expect(page.getByTestId('NavigationItem-logIn')).not.toBeAttached();
      await expect(page.getByTestId('UserDropdown')).not.toBeAttached();
    });

    test('authenticates the user correctly', async ({ page }) => {
      const login = page.waitForResponse((response) => response.url().includes('/api/auth/login'));
      await page.goto(CALLBACK_URL);
      await login;
      await expectPathname(page, '/');
    });

    test('stores the session token', async ({ page }) => {
      await page.goto(CALLBACK_URL);
      await expectPathname(page, '/');

      await expect.poll(() => page.evaluate(() => window.localStorage.getItem('token'))).toBe('e2e.session.token');
    });

    test('handles tokens received in the home page in the callback view', async ({ page }) => {
      await page.goto('/?token=s3CM7rzuQKurE0U_Enq_3RHTYrm7XyyT');
      await expect(page.getByTestId('Callback-container')).toBeAttached();
    });

    test('redirects to the home page without token', async ({ page }) => {
      await page.goto('/lastfm/callback/');
      await expectPathname(page, '/');
    });

    test('hides login link in navbar', async ({ page }) => {
      await page.goto(CALLBACK_URL);
      await expect(page.getByTestId('Navigation-login-link')).not.toBeAttached();
    });

    test('shows the correct steps and status', async ({ page }) => {
      // Gated routes (registered after the ones in beforeEach, so they take
      // precedence) let each step be asserted deterministically.
      const loginGate = gate();
      const userGate = gate();
      const settingsGate = gate();

      await page.route(openscrobblerApi('auth/login'), async (route) => {
        await loginGate.released;
        await fulfillWithFixture(route, 'api/v4/auth/login-success.json');
      });
      await page.route(openscrobblerApi('user'), async (route) => {
        await userGate.released;
        await fulfillWithFixture(route, 'api/v4/user/authenticated.json');
      });
      await page.route(openscrobblerApi('settings'), async (route) => {
        await settingsGate.released;
        await fulfillWithFixture(route, 'api/v4/settings/authenticated.json');
      });

      await page.goto(CALLBACK_URL);
      await expect(page.getByTestId('Callback-container')).toBeAttached();

      // Step 1: Validating token
      await expect(progressItem(page, 'Validating token')).toHaveAttribute('data-status', 'loading');
      await expect(progressItem(page, 'user details')).toHaveAttribute('data-status', 'waiting');
      await expect(progressItem(page, 'preferences')).toHaveAttribute('data-status', 'waiting');

      // Step 2: Fetching user details
      loginGate.open();
      await expect(progressItem(page, 'Validating token')).toHaveAttribute('data-status', 'done');
      await expect(progressItem(page, 'user details')).toHaveAttribute('data-status', 'loading');
      await expect(progressItem(page, 'preferences')).toHaveAttribute('data-status', 'waiting');

      // Step 3: Reload settings
      userGate.open();
      await expect(progressItem(page, 'Validating token')).toHaveAttribute('data-status', 'done');
      await expect(progressItem(page, 'user details')).toHaveAttribute('data-status', 'done');
      await expect(progressItem(page, 'preferences')).toHaveAttribute('data-status', 'loading');

      // Step 4: All set and redirects home
      settingsGate.open();
      await expect(progressItem(page, 'Validating token')).toHaveAttribute('data-status', 'done');
      await expect(progressItem(page, 'user details')).toHaveAttribute('data-status', 'done');
      await expect(progressItem(page, 'preferences')).toHaveAttribute('data-status', 'done');
      await expectPathname(page, '/');
    });
  });

  test.describe('Visitor (unhappy path)', () => {
    test.beforeEach(async ({ page }) => {
      await page.route(openscrobblerApi('user'), async (route) => {
        await delay(requestDelay);
        await fulfillWithFixture(route, 'api/v4/user/authenticated.json');
      });

      await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
      await mockApi(page, 'auth/login', 'api/v4/auth/login-success.json', { method: 'POST' });
    });

    test('shows an error if the token is invalid', async ({ page }) => {
      await mockApi(page, 'auth/login', 'api/v4/auth/login-failure.json', { method: 'POST', status: 502 });

      const login = page.waitForResponse((response) => response.url().includes('/api/auth/login'));
      await page.goto(CALLBACK_URL);
      await login;

      await expect(progressItem(page, 'Validating token')).toHaveAttribute('data-status', 'error');
      await expect(progressItem(page, 'user details')).toHaveAttribute('data-status', 'waiting');
      await expect(progressItem(page, 'preferences')).toHaveAttribute('data-status', 'waiting');

      await expect(page.getByTestId('Callback-issues-block')).toBeAttached();
      await expect(page.getByTestId('Callback-try-again')).toBeAttached();

      expect(new URL(page.url()).pathname).toContain('/lastfm/callback/');
    });

    test('shows the error code if the login request gets no response', async ({ page }) => {
      await page.route(openscrobblerApi('auth/login'), (route) => route.abort());

      await page.goto(CALLBACK_URL);

      await expect(page.getByTestId('Callback-issues-block')).toContainText('ERR_NETWORK');
      await expect(page.getByTestId('Callback-try-again')).toBeAttached();
    });

    test.skip('redirects to login page when try again button is clicked', async () => {
      // Skipped: the try again button redirects to last.fm, and since it's a
      // third party site we don't want to rely on it for testing.
    });

    test('shows an error if the user endpoint returns no user', async ({ page }) => {
      await page.route(openscrobblerApi('user'), (route) => route.fulfill({ json: { success: true, user: {} } }));

      await page.goto(CALLBACK_URL);

      await expect(page.getByTestId('Callback-issues-block')).toBeAttached();
      expect(new URL(page.url()).pathname).toContain('/lastfm/callback');
    });

    test('shows an error if Last.fm user endpoint is not available', async ({ page }) => {
      await page.route(openscrobblerApi('user'), (route) =>
        fulfillWithFixture(route, 'api/v4/user/lastfm-unavailable.json', 502)
      );

      await page.goto(CALLBACK_URL);

      await expect(page.getByTestId('Callback-issues-block')).toBeAttached();
      expect(new URL(page.url()).pathname).toContain('/lastfm/callback');
    });

    test('resolves settings even if they fail and move onto the song view', async ({ page }) => {
      await page.route(openscrobblerApi('settings'), (route) =>
        route.fulfill({ status: 500, json: { success: false, error: { statusCode: 500, message: 'nope' } } })
      );

      const settings = page.waitForResponse((response) => response.url().includes('/api/settings'));
      await page.goto(CALLBACK_URL);
      await settings;

      // The failed state shows only briefly before redirecting home, so all of
      // it is asserted atomically: the preferences step errors and the issues
      // message shows up, but the "Try again" button doesn't (soft fail).
      await page.waitForFunction(() => {
        const items = Array.from(document.querySelectorAll('[data-cy="ProgressItem"]'));
        const preferencesFailed = items.some(
          (item) => item.textContent?.includes('preferences') && item.getAttribute('data-status') === 'error'
        );
        const issuesBlock = document.querySelector('[data-cy="Callback-issues-block"]') !== null;
        const tryAgain = document.querySelector('[data-cy="Callback-try-again"]') !== null;
        return preferencesFailed && issuesBlock && !tryAgain;
      });

      await expectPathname(page, '/');
    });
  });

  test.describe('Turnstile', () => {
    test.beforeEach(async ({ page }) => {
      await mockApi(page, 'auth/login', 'api/v4/auth/login-success.json', { method: 'POST' });
      await mockApi(page, 'user', 'api/v4/user/authenticated.json');
      await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
    });

    test('skips the turnstile if not configured', async ({ page }) => {
      await page.addInitScript(() => {
        window.getTurnstileSiteKey = () => null;
      });
      await page.goto('/?token=s3CM7rzuQKurE0U_Enq_3RHTYrm7XyyT');
      await expect(page.getByTestId('ProgressItem')).toHaveCount(3);
    });

    test('shows the human verification item if configured', async ({ page }) => {
      await page.addInitScript(() => {
        window.getTurnstileSiteKey = () => '3x00000000000000000000FF';
      });
      await page.goto('/?token=s3CM7rzuQKurE0U_Enq_3RHTYrm7XyyT');
      await expect(progressItem(page, 'human')).toBeAttached();
    });

    test.fixme('checks if the user is human', async () => {});
  });

  test.describe('Already logged in user', () => {
    let loginCalls: string[];

    test.beforeEach(async ({ page }) => {
      loginCalls = [];
      await loginAs(page);
      await mockApi(page, 'user', 'api/v4/user/authenticated.json');
      await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
      await page.route(openscrobblerApi('auth/login'), async (route) => {
        loginCalls.push(route.request().url());
        await route.fulfill({ json: {} });
      });
    });

    test('redirects to the home page with token', async ({ page }) => {
      await page.goto(CALLBACK_URL);
      await expectPathname(page, '/');
      expect(loginCalls).toEqual([]);
    });

    test('redirects to the home page without token', async ({ page }) => {
      await page.goto('/lastfm/callback/');
      await expectPathname(page, '/');
      expect(loginCalls).toEqual([]);
    });

    test('shows only a spinner while doing the redirection', async ({ page }) => {
      // Hold back user data to allow a realistic rendering of the spinner
      const userGate = gate();
      await page.route(openscrobblerApi('user'), async (route) => {
        await userGate.released;
        await fulfillWithFixture(route, 'api/v4/user/authenticated.json');
      });

      await page.goto(CALLBACK_URL);
      await expect(page.getByTestId('Callback-Spinner')).toBeAttached();
      await expect(page.getByTestId('Callback-container')).not.toBeAttached();

      userGate.open();
      await expectPathname(page, '/');
    });
  });
});
