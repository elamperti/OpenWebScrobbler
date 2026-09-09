import { openscrobblerAPI } from '../apiClient';
import { prepareScrobbles } from '../transformers/scrobble.transformer';

import type { Scrobble } from 'utils/types/scrobble';

export function scrobble(scrobbles: Scrobble[], validationToken: string) {
  return openscrobblerAPI.post('/lastfm/scrobble', {
    tracks: prepareScrobbles(scrobbles),
    validationToken,
  });
}
