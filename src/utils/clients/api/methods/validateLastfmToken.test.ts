import * as Sentry from '@sentry/react';
import { AxiosError } from 'axios';

import { openscrobblerAPI } from '../apiClient';
import { setSessionToken } from '../sessionToken';
import { validateLastfmToken } from './validateLastfmToken';

vi.mock('@sentry/react', () => ({ captureException: vi.fn() }));
vi.mock('../apiClient', () => ({ openscrobblerAPI: { post: vi.fn() } }));
vi.mock('../sessionToken', () => ({ setSessionToken: vi.fn() }));

const LASTFM_TOKEN = 'lastfm-s3cret';
const post = vi.mocked(openscrobblerAPI.post);
const captureException = vi.mocked(Sentry.captureException);

const login = () => validateLastfmToken(LASTFM_TOKEN, 'turnstile-s3cret');

function failWith(message: string, code: string, response?: { status: number; data: unknown }) {
  const config = { data: JSON.stringify({ token: LASTFM_TOKEN, cfchallenge: 'turnstile-s3cret' }) };
  post.mockRejectedValue(new AxiosError(message, code, config as any, null, response as any));
}

describe('validateLastfmToken', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('stores the session token of a successful login and reports nothing', async () => {
    post.mockResolvedValue({ status: 200, data: { success: true, token: 'jwt' } });

    await expect(login()).resolves.toEqual({ success: true, token: 'jwt' });
    expect(setSessionToken).toHaveBeenCalledWith('jwt');
    expect(captureException).not.toHaveBeenCalled();
  });

  it('returns a failure explained by the API without reporting it', async () => {
    const error = { statusCode: 429, code: 'RATE_LIMITED', message: 'Too many requests' };
    failWith('Request failed', 'ERR_BAD_REQUEST', { status: 429, data: { success: false, error } });

    const result = await login();

    expect(result.error).toEqual({ code: 'RATE_LIMITED', message: 'Too many requests' });
    expect(captureException).not.toHaveBeenCalled();
  });

  it('shows and reports why a request got no response', async () => {
    failWith('Network Error', 'ERR_NETWORK');

    const result = await login();

    expect(result).toEqual({
      success: false,
      token: null,
      error: { code: 'ERR_NETWORK', message: 'Network Error' },
    });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining('ERR_NETWORK') }),
      expect.objectContaining({
        tags: { loginFailure: 'ERR_NETWORK' },
        extra: { status: undefined, online: navigator.onLine },
      })
    );
  });

  it('shows and reports an error response that is not the API envelope', async () => {
    failWith('Request failed', 'ERR_BAD_REQUEST', { status: 403, data: '<html>Blocked</html>' });

    const result = await login();

    expect(result.error).toEqual({ code: 'INVALID_RESPONSE', message: 'Unexpected response (HTTP 403)' });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException.mock.calls[0][1]).toMatchObject({ extra: { status: 403 } });
  });

  it('shows and reports a successful response that carries no session', async () => {
    post.mockResolvedValue({ status: 200, data: '<html></html>' });

    const result = await login();

    expect(result.error).toEqual({ code: 'INVALID_RESPONSE', message: 'Unexpected response (HTTP 200)' });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(setSessionToken).not.toHaveBeenCalled();
  });

  it('keeps the generic code when the failure has none', async () => {
    post.mockRejectedValue(new Error('Something odd'));

    const result = await login();

    expect(result.error).toEqual({ code: -1, message: 'Something odd' });
    expect(captureException).toHaveBeenCalledTimes(1);
  });

  // The Axios error holds the request body, tokens included.
  it('does not hand the tokens to Sentry', async () => {
    failWith('Network Error', 'ERR_NETWORK');
    await login();

    const [error, context] = captureException.mock.calls[0];
    expect(error).not.toHaveProperty('config');
    expect((error as Error).cause).toBeUndefined();
    expect(JSON.stringify([(error as Error).message, context])).not.toContain('s3cret');
  });
});
