import qs from 'qs';

import { expect, mockApi, test } from '../support/test';

import type { Page } from '@playwright/test';

const scrobblingBaseDate = Date.UTC(2023, 5, 30, 23, 59, 4, 123);

async function submitAndParseScrobble(page: Page) {
  const scrobbleRequest = page.waitForRequest(
    (request) => request.url().includes('/api/v2/scrobble.php') && request.method() === 'POST'
  );
  await page.getByTestId('scrobble-button').click();
  const request = await scrobbleRequest;
  return qs.parse(request.postData() ?? '');
}

test.describe('Scrobble song (scrobbling)', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page, 'user.php', 'api/v2/user/authenticated.json');
    await mockApi(page, 'settings.php', 'api/v2/settings/authenticated.json');
    await mockApi(page, 'scrobble.php', 'api/v2/scrobble/success.json', { method: 'POST' });

    await page.clock.setFixedTime(new Date(scrobblingBaseDate));

    await page.goto('/scrobble/song');
    expect(new URL(page.url()).pathname).toBe('/scrobble/song');

    await page.getByTestId('SongForm-artist').fill('Arctic Monkeys');
    await page.getByTestId('SongForm-title').fill('Arabella');
    await page.getByTestId('SongForm-album').fill('AM');
    await page.getByTestId('SongForm-albumArtist').fill('Other');
  });

  test('submits the expected data', async ({ page }) => {
    const body = await submitAndParseScrobble(page);

    expect(body).toMatchObject({
      artist: ['Arctic Monkeys'],
      track: ['Arabella'],
      album: ['AM'],
      albumArtist: ['Other'],
      timestamp: ['2023-06-30T23:59:04.123Z'],
    });
  });

  test('submits a different time when the user changes it', async ({ page }) => {
    await page.getByTestId('timestampMode-custom').click();
    await page.getByTestId('DateTimePicker-time').fill('10:20:45');

    const body = await submitAndParseScrobble(page);

    expect(body).toMatchObject({ timestamp: ['2023-07-01T07:20:45.000Z'] });
  });

  test('submits a different date when the user changes it', async ({ page }) => {
    await page.getByTestId('timestampMode-custom').click();

    await page.getByTestId('DateTimePicker-time').fill('10:20:45');

    await page.getByTestId('DateTimePicker-date').click();
    const datePicker = page.locator('#rdp-popover');
    await datePicker.getByRole('button', { name: /previous month/i }).click();
    await datePicker.getByLabel('Wednesday, June 28th, 2023').click();
    await page.keyboard.press('Escape'); // light-dismiss the date popover

    const body = await submitAndParseScrobble(page);

    expect(body).toMatchObject({ timestamp: ['2023-06-28T07:20:45.000Z'] });
  });
});
