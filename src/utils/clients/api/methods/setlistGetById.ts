import { openscrobblerAPI } from 'utils/clients/api/apiClient';

import { setlistTransformer } from '../transformers/setlist.transformer';

export async function getSetlistById(setlistId) {
  const { data } = await openscrobblerAPI.get(`/setlistfm/setlist/${setlistId}`);

  return setlistTransformer(data?.setlist, true);
}
