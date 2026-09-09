import { callbackTransformer } from './callback.transformer';

describe('callbackTransformer', () => {
  it('reads the token out of a successful login', () => {
    expect(callbackTransformer({ success: true, token: 'jwt' })).toEqual({
      success: true,
      token: 'jwt',
    });
  });

  it('reads the code and message out of the error envelope', () => {
    const raw = {
      success: false,
      error: { statusCode: 401, code: 'LASTFM_SESSION_EXPIRED', message: 'Last.fm session expired' },
    };

    expect(callbackTransformer(raw)).toEqual({
      success: false,
      token: null,
      error: { code: 'LASTFM_SESSION_EXPIRED', message: 'Last.fm session expired' },
    });
  });

  it('falls back to the status code when the error carries no code', () => {
    const raw = { success: false, error: { statusCode: 400, message: 'Invalid token' } };

    expect(callbackTransformer(raw).error).toEqual({ code: 400, message: 'Invalid token' });
  });

  // An unmatched route answers with plain text, and a network failure with nothing at all.
  it('survives a body that is not the envelope', () => {
    for (const raw of ['404 Not Found', undefined, null, {}]) {
      expect(callbackTransformer(raw)).toEqual({
        success: false,
        token: null,
        error: { code: -1, message: 'Unknown error' },
      });
    }
  });

  it('does not report success without a token', () => {
    expect(callbackTransformer({ success: true }).success).toBe(false);
  });
});
