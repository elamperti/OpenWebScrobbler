import axios, { AxiosError } from 'axios';

import { createAlert } from 'components/AlertZone/alertBridge';
import { performLogOut } from 'utils/session';

import { attachResponseHandler } from './apiErrorHandler';

import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

vi.mock('components/AlertZone/alertBridge', () => ({ createAlert: vi.fn() }));
vi.mock('utils/session', () => ({ performLogOut: vi.fn() }));

type FakeResponse = { status: number; data?: any; headers?: Record<string, string> };

function clientReturning({ status, data = {}, headers = {} }: FakeResponse) {
  const client = axios.create({
    adapter: async (config: InternalAxiosRequestConfig) => {
      const response = { status, statusText: '', data, headers, config, request: {} };
      if (status >= 200 && status < 300) return response;
      throw new AxiosError('request failed', `${status}`, config, null, response as any);
    },
  });

  attachResponseHandler(client);
  return client;
}

function request(response: FakeResponse, config?: AxiosRequestConfig) {
  return clientReturning(response).get('/anything', config);
}

// The interceptor keeps one flag across requests; a success is what clears it.
const clearInterceptorState = () => request({ status: 200 });

// Not every test environment provides localStorage.
function createLocalStorageStub(): Partial<Storage> {
  const entries = new Map<string, string>();
  return {
    clear: () => entries.clear(),
    getItem: (key: string) => entries.get(key) ?? null,
    removeItem: (key: string) => {
      entries.delete(key);
    },
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  };
}

describe('the API response handler', () => {
  beforeEach(async () => {
    vi.stubGlobal('localStorage', createLocalStorageStub());
    await clearInterceptorState();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('token refresh', () => {
    it('stores a refreshed token from a successful response', async () => {
      await request({ status: 200, headers: { 'x-refreshed-token': 'fresh-jwt' } });

      expect(localStorage.getItem('token')).toBe('fresh-jwt');
    });

    // Sessions slide on errors too; ignoring those logs users out once their token ages out.
    it('stores a refreshed token from a failed response', async () => {
      await expect(request({ status: 500, headers: { 'x-refreshed-token': 'fresh-jwt' } })).rejects.toBeTruthy();

      expect(localStorage.getItem('token')).toBe('fresh-jwt');
    });

    it('leaves the stored token alone when no header is sent', async () => {
      localStorage.setItem('token', 'current-jwt');
      await request({ status: 200 });

      expect(localStorage.getItem('token')).toBe('current-jwt');
    });
  });

  describe('401 responses', () => {
    it('says nothing when no token was sent', async () => {
      const body = { success: false, error: { statusCode: 401, code: 'NO_TOKEN' } };
      await expect(request({ status: 401, data: body })).rejects.toBeTruthy();

      expect(performLogOut).not.toHaveBeenCalled();
      expect(createAlert).not.toHaveBeenCalled();
    });

    it('logs out on an expired token', async () => {
      const body = { success: false, error: { statusCode: 401, code: 'TOKEN_EXPIRED' } };
      await expect(request({ status: 401, data: body })).rejects.toBeTruthy();

      expect(performLogOut).toHaveBeenCalledWith(expect.objectContaining({ message: 'loginAgain' }));
    });

    it('logs out once when several requests fail at the same time', async () => {
      const body = { success: false, error: { statusCode: 401, code: 'TOKEN_INVALID' } };
      const client = clientReturning({ status: 401, data: body });

      await Promise.allSettled([client.get('/a'), client.get('/b'), client.get('/c')]);

      expect(performLogOut).toHaveBeenCalledTimes(1);
    });

    it('logs out even when the caller renders its own errors', async () => {
      const body = { success: false, error: { statusCode: 401, code: 'LASTFM_SESSION_EXPIRED' } };
      await expect(request({ status: 401, data: body }, { silenceAlerts: true })).rejects.toBeTruthy();

      expect(performLogOut).toHaveBeenCalledTimes(1);
    });
  });

  describe('alerts', () => {
    it('warns when the request was rate limited', async () => {
      await expect(request({ status: 429 })).rejects.toBeTruthy();

      expect(createAlert).toHaveBeenCalledWith(expect.objectContaining({ title: 'slowDown' }));
    });

    it('reports an upstream provider failure as a service outage', async () => {
      await expect(request({ status: 502 })).rejects.toBeTruthy();

      expect(createAlert).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'serviceUnavailable', message: 'lastfmUnavailable' })
      );
    });

    it('stays quiet on a 400, which the caller renders itself', async () => {
      await expect(request({ status: 400 })).rejects.toBeTruthy();

      expect(createAlert).not.toHaveBeenCalled();
    });

    it('stays quiet when the caller asked it to', async () => {
      await expect(request({ status: 429 }, { silenceAlerts: true })).rejects.toBeTruthy();

      expect(createAlert).not.toHaveBeenCalled();
    });
  });

  // Unmatched routes answer with a plain text body, so nothing may assume JSON.
  it('reads a body that is not JSON without failing', async () => {
    await expect(request({ status: 404, data: '404 Not Found' })).rejects.toBeInstanceOf(AxiosError);

    expect(performLogOut).not.toHaveBeenCalled();
  });

  it('rejects with the error, so callers keep access to the response', async () => {
    const body = { success: false, error: { statusCode: 400, message: 'Invalid language code' } };

    await expect(request({ status: 400, data: body })).rejects.toMatchObject({
      response: { status: 400, data: body },
    });
  });
});
