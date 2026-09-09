import { openscrobblerAPI } from '../apiClient';
import { getSessionToken } from '../sessionToken';
import { userTransformer } from '../transformers/user.transformer';

const anonymousUser = userTransformer(null);

export function userGetProfile() {
  // Every profile read is a live Last.fm call, and without a token the API can
  // only answer 401, so an anonymous visit costs no request at all.
  if (!getSessionToken()) {
    return Promise.resolve(anonymousUser);
  }

  return openscrobblerAPI
    .get('/user')
    .then(({ data }) => userTransformer(data))
    .catch((error) => {
      // Covers a token cleared while this request was in flight.
      if (error?.response?.status === 401 && error.response.data?.error?.code === 'NO_TOKEN') {
        return anonymousUser;
      }
      throw error;
    });
}
