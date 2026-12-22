import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useSettings } from 'hooks/useSettings';

import FriendScrobbles from './FriendScrobbles';

import type { Scrobble } from 'utils/types/scrobble';

const setKeepOriginalTimestamp = vi.fn();

vi.mock('hooks/useSettings', () => ({ useSettings: vi.fn() }));
vi.mock('hooks/useKeepOriginalTimestamp', () => ({ useKeepOriginalTimestamp: () => setKeepOriginalTimestamp }));
vi.mock('utils/clients/lastfm/methods/userGetProfile', () => ({
  userGetProfile: () => Promise.resolve({ name: 'elamperti' }),
}));
vi.mock('components/Captcha', () => ({ TurnstileWrapper: () => null }));
vi.mock('components/Scrobble', () => ({ ScrobbleList: () => null }));
vi.mock('./RefreshProfile', () => ({ default: () => null }));
vi.mock('./UserCard', () => ({ default: () => null }));

const scrobbles = [{ artist: 'Soda Stereo', title: 'De música ligera', timestamp: new Date(0) }] as Scrobble[];

const renderCheckbox = (settings: { keepOriginalTimestamp: boolean } | undefined) => {
  vi.mocked(useSettings).mockReturnValue({ settings } as ReturnType<typeof useSettings>);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FriendScrobbles username="elamperti" scrobbles={scrobbles} loading={false} />
    </QueryClientProvider>
  );
  return screen.findByRole('checkbox');
};

describe('FriendScrobbles original timestamp checkbox', () => {
  beforeEach(() => setKeepOriginalTimestamp.mockClear());

  it('sets the opposite value when clicked', async () => {
    const checkbox = await renderCheckbox({ keepOriginalTimestamp: true });
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);

    expect(setKeepOriginalTimestamp).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('is disabled while settings are unavailable', async () => {
    expect(await renderCheckbox(undefined)).toBeDisabled();
  });
});
