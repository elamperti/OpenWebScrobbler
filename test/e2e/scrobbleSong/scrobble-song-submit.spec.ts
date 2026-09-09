import { expect, lastfmApi, loginAs, mockApi, test } from '../support/test';

import type { Page } from '@playwright/test';

const scrobblingBaseDate = Date.UTC(2023, 5, 30, 23, 59, 4, 123);

async function submitAndParseScrobble(page: Page) {
  const scrobbleRequest = page.waitForRequest(
    (request) => request.url().includes('/api/lastfm/scrobble') && request.method() === 'POST'
  );
  await page.getByTestId('scrobble-button').click();
  const request = await scrobbleRequest;
  return request.postDataJSON();
}

test.describe('Scrobble song (scrobbling)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await mockApi(page, 'user', 'api/v4/user/authenticated.json');
    await mockApi(page, 'settings', 'api/v4/settings/authenticated.json');
    await mockApi(page, 'lastfm/scrobble', 'api/v4/lastfm/scrobble-success.json', { method: 'POST' });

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

    expect(body.tracks).toEqual([
      {
        artist: 'Arctic Monkeys',
        track: 'Arabella',
        album: 'AM',
        albumArtist: 'Other',
        timestamp: '2023-06-30T23:59:04.123Z',
      },
    ]);
  });

  // An empty album is rejected outright, so the key has to be left out instead.
  test('leaves out the album fields when they are empty', async ({ page }) => {
    // Without an album the cover is looked up from the track instead
    await page.route(lastfmApi('track.getInfo'), (route) => route.fulfill({ json: {} }));

    await page.getByTestId('SongForm-album').clear();
    await page.getByTestId('SongForm-albumArtist').clear();

    const body = await submitAndParseScrobble(page);

    expect(body.tracks).toEqual([
      {
        artist: 'Arctic Monkeys',
        track: 'Arabella',
        timestamp: '2023-06-30T23:59:04.123Z',
      },
    ]);
  });

  test('submits a different time when the user changes it', async ({ page }) => {
    await page.getByTestId('timestampMode-custom').click();
    await page.getByTestId('DateTimePicker-time').fill('10:20:45');

    const body = await submitAndParseScrobble(page);

    expect(body.tracks[0]).toMatchObject({ timestamp: '2023-07-01T07:20:45.000Z' });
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

    expect(body.tracks[0]).toMatchObject({ timestamp: '2023-06-28T07:20:45.000Z' });
  });
});
