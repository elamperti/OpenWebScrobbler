import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect } from '@playwright/test';

import type { Page, Route } from '@playwright/test';

const FIXTURES_DIR = path.join(__dirname, '..', '..', 'fixtures');

// Hosts the test server lives on; everything else is considered external
const LOCAL_HOSTNAMES = ['127.0.0.1', 'localhost'];

// Same-origin prefix the dev server proxies to the API
const API_PREFIX = '/api';

export function readFixture(fixture: string): string {
  return fs.readFileSync(path.join(FIXTURES_DIR, fixture), 'utf-8');
}

export async function fulfillWithFixture(route: Route, fixture: string, status = 200) {
  await route.fulfill({ status, contentType: 'application/json', body: readFixture(fixture) });
}

// URL predicate for Last.fm API calls of a given method (plus optional query params)
export function lastfmApi(method: string, params: Record<string, string> = {}) {
  return (url: URL) =>
    url.hostname === 'ws.audioscrobbler.com' &&
    url.searchParams.get('method') === method &&
    Object.entries(params).every(([key, value]) => url.searchParams.get(key) === value);
}

// URL predicate for an API endpoint, which discriminates by path (plus optional query params)
export function openscrobblerApi(endpoint: string, params: Record<string, string> = {}) {
  return (url: URL) =>
    url.pathname === `${API_PREFIX}/${endpoint}` &&
    Object.entries(params).every(([key, value]) => url.searchParams.get(key) === value);
}

interface MockOptions {
  method?: string;
  status?: number;
  params?: Record<string, string>;
}

// Mocks an API endpoint with a fixture; other HTTP methods fall through
export async function mockApi(page: Page, endpoint: string, fixture: string, options: MockOptions = {}) {
  const { method = 'GET', status = 200, params = {} } = options;
  await page.route(openscrobblerApi(endpoint, params), async (route) => {
    if (route.request().method() !== method) {
      return route.fallback();
    }
    await fulfillWithFixture(route, fixture, status);
  });
}

export async function mockLastfm(
  page: Page,
  method: string,
  fixture: string,
  { params = {}, status = 200 }: { params?: Record<string, string>; status?: number } = {}
) {
  await page.route(lastfmApi(method, params), (route) => fulfillWithFixture(route, fixture, status));
}

/*
  Seeds a session token before the app boots. Without it every authenticated
  spec silently exercises the anonymous path: the client skips the profile
  request entirely when there is no token, and some assertions still pass.
 */
export async function loginAs(page: Page, token = 'e2e.session.token') {
  await page.addInitScript((value) => window.localStorage.setItem('token', value), token);
}

// One-shot gate to hold back a mocked response until the test releases it
export function gate() {
  let open: () => void;
  const released = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { open: open!, released };
}

export async function expectPathname(page: Page, pathname: string) {
  await expect.poll(() => new URL(page.url()).pathname, { message: `pathname should be ${pathname}` }).toBe(pathname);
}

export const test = base.extend<{ apiCalls: string[] }>({
  apiCalls: async ({ page }, use) => {
    const calls: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (LOCAL_HOSTNAMES.includes(url.hostname) && url.pathname.startsWith(`${API_PREFIX}/`)) {
        calls.push(`${request.method()} ${url.pathname}`);
      }
    });
    await use(calls);
  },
  page: async ({ page }, use) => {
    const unmockedLastfmCalls: string[] = [];
    const unmockedApiCalls: string[] = [];

    // Tests must not touch the network: abort anything outside the local test server
    await page.route(
      (url) => !LOCAL_HOSTNAMES.includes(url.hostname),
      (route) => route.abort()
    );

    // Catch-all guard for un-mocked Last.fm API requests (fails the test on teardown)
    await page.route(
      (url) => url.hostname === 'ws.audioscrobbler.com',
      async (route) => {
        unmockedLastfmCalls.push(route.request().url());
        await route.fulfill({
          status: 500,
          json: { error: 500, message: `Unintercepted request to ${route.request().url()}` },
        });
      }
    );

    // Same guard for the API: without it an un-mocked call reaches the dev proxy
    await page.route(
      (url) => LOCAL_HOSTNAMES.includes(url.hostname) && url.pathname.startsWith(`${API_PREFIX}/`),
      async (route) => {
        unmockedApiCalls.push(`${route.request().method()} ${new URL(route.request().url()).pathname}`);
        await route.fulfill({
          status: 500,
          json: { success: false, error: { statusCode: 500, message: 'Unintercepted API request' } },
        });
      }
    );

    // Global default mock data
    await mockLastfm(page, 'user.getInfo', 'lastfm/user/getInfo.elamperti.json');
    await mockLastfm(page, 'album.getInfo', 'lastfm/album/getInfo.am.json');

    await use(page);

    expect(unmockedLastfmCalls, 'Un-mocked Last.fm API requests during test').toEqual([]);
    expect(unmockedApiCalls, 'Un-mocked API requests during test').toEqual([]);
  },
});

export { expect };
