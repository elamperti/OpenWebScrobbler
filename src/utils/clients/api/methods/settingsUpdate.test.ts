import { openscrobblerAPI } from '../apiClient';
import { settingsUpdate } from './settingsUpdate';

import type { Settings } from 'utils/types/settings';

vi.mock('../apiClient', () => ({
  openscrobblerAPI: { patch: vi.fn().mockResolvedValue({ data: { success: true } }) },
}));

const patchBody = () => (openscrobblerAPI.patch as any).mock.calls.at(-1)[1];

describe('settingsUpdate', () => {
  it('sends only the writable settings', async () => {
    await settingsUpdate({
      lang: 'pt-BR',
      use12Hours: true,
      hasActiveSubscription: true,
      patreonId: '12345',
    } as Partial<Settings>);

    expect(openscrobblerAPI.patch).toHaveBeenCalledWith('/settings', expect.anything(), expect.anything());
    // The API validates strictly: a server-managed key would fail the whole save.
    expect(patchBody()).toEqual({ lang: 'pt-BR', use12Hours: true });
  });

  it('leaves out the settings that were not part of the change', async () => {
    await settingsUpdate({ catchPaste: false });

    expect(patchBody()).toEqual({ catchPaste: false });
  });

  it('sends booleans rather than their string form', async () => {
    await settingsUpdate({ showTrackNumbers: 'true' } as unknown as Partial<Settings>);

    expect(patchBody()).toEqual({ showTrackNumbers: true });
  });

  it('resolves with what was sent, since the API echoes nothing back', async () => {
    await expect(settingsUpdate({ keepOriginalTimestamp: false })).resolves.toEqual({
      keepOriginalTimestamp: false,
    });
  });
});
