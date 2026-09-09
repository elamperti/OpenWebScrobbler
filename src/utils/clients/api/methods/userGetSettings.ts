import { openscrobblerAPI } from '../apiClient';
import { settingsTransformer } from '../transformers/settings.transformer';

export function userGetSettings() {
  // ToDo: debounce
  return openscrobblerAPI.get('/settings').then(({ data }) => settingsTransformer(data?.settings));
}
