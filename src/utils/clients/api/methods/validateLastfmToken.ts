import { openscrobblerAPI } from '../apiClient';
import { setSessionToken } from '../sessionToken';
import { callbackTransformer } from '../transformers/callback.transformer';

export function validateLastfmToken(lastfmToken: string, turnstileToken: string) {
  return (
    openscrobblerAPI
      .post('/auth/login', { token: lastfmToken, cfchallenge: turnstileToken }, { silenceAlerts: true })
      .then(({ data }) => data)
      // The callback view renders the failure itself, so a rejection has to come
      // back as data instead of propagating.
      .catch((error) => error?.response?.data)
      .then((rawData) => {
        const data = callbackTransformer(rawData);

        // JWT
        if (data.success && data.token) {
          setSessionToken(data.token);
        }

        return data;
      })
  );
}
