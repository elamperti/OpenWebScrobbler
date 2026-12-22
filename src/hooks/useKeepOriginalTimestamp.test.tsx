import { act, renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { settingsUpdate } from 'utils/clients/api/methods/settingsUpdate';

import { SAVE_DEBOUNCE_PERIOD, useKeepOriginalTimestamp } from './useKeepOriginalTimestamp';

import type { ReactNode } from 'react';
import type { Settings } from 'utils/types/settings';

vi.mock('utils/clients/api/methods/settingsUpdate', () => ({ settingsUpdate: vi.fn() }));

const SETTINGS_KEY = ['user', 'settings'];

describe('useKeepOriginalTimestamp', () => {
  let queryClient: QueryClient;

  const cachedSettings = () => queryClient.getQueryData<Settings>(SETTINGS_KEY);

  const renderSetter = () =>
    renderHook(() => useKeepOriginalTimestamp(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

  const advance = (milliseconds: number) => act(() => vi.advanceTimersByTimeAsync(milliseconds));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(settingsUpdate).mockReset().mockResolvedValue({});
    queryClient = new QueryClient();
    queryClient.setQueryData(SETTINGS_KEY, { keepOriginalTimestamp: true, use12Hours: true });
  });

  afterEach(() => {
    queryClient.clear();
    vi.useRealTimers();
  });

  it('applies the change immediately without calling the endpoint', () => {
    const { result } = renderSetter();
    act(() => result.current(false));

    expect(cachedSettings()).toEqual({ keepOriginalTimestamp: false, use12Hours: true });
    expect(settingsUpdate).not.toHaveBeenCalled();
  });

  it('saves only the final value after a burst of changes', async () => {
    const { result } = renderSetter();
    for (const value of [false, true, false]) {
      act(() => result.current(value));
      await advance(SAVE_DEBOUNCE_PERIOD / 2);
    }
    expect(settingsUpdate).not.toHaveBeenCalled();

    await advance(SAVE_DEBOUNCE_PERIOD);
    expect(settingsUpdate).toHaveBeenCalledTimes(1);
    expect(settingsUpdate).toHaveBeenCalledWith({ keepOriginalTimestamp: false });
  });

  it('saves a pending change once when unmounted', async () => {
    const { result, unmount } = renderSetter();
    act(() => result.current(false));
    unmount();
    await advance(SAVE_DEBOUNCE_PERIOD * 2);

    expect(settingsUpdate).toHaveBeenCalledTimes(1);
    expect(settingsUpdate).toHaveBeenCalledWith({ keepOriginalTimestamp: false });
  });

  it('sends nothing on unmount when there are no pending changes', async () => {
    const { unmount } = renderSetter();
    unmount();
    await advance(SAVE_DEBOUNCE_PERIOD);

    expect(settingsUpdate).not.toHaveBeenCalled();
  });

  it('keeps the newest value, and saves it last, when an earlier save is slow', async () => {
    let finishFirstSave: (saved: Partial<Settings>) => void = () => {};
    vi.mocked(settingsUpdate).mockImplementationOnce(() => new Promise((resolve) => (finishFirstSave = resolve)));

    const { result } = renderSetter();
    act(() => result.current(false));
    await advance(SAVE_DEBOUNCE_PERIOD);
    act(() => result.current(true));
    await advance(SAVE_DEBOUNCE_PERIOD);
    expect(settingsUpdate).toHaveBeenCalledTimes(1);

    finishFirstSave({ keepOriginalTimestamp: false });
    await advance(0);

    expect(cachedSettings()?.keepOriginalTimestamp).toBe(true);
    expect(settingsUpdate).toHaveBeenCalledTimes(2);
    expect(settingsUpdate).toHaveBeenLastCalledWith({ keepOriginalTimestamp: true });
  });

  it('keeps the chosen value when saving fails', async () => {
    vi.mocked(settingsUpdate).mockRejectedValue(new Error('Network Error'));
    const { result } = renderSetter();
    act(() => result.current(false));
    await advance(SAVE_DEBOUNCE_PERIOD);

    expect(settingsUpdate).toHaveBeenCalledTimes(1);
    expect(cachedSettings()?.keepOriginalTimestamp).toBe(false);
  });

  it('does not cache partial settings when they have not loaded', () => {
    queryClient.clear();
    const { result } = renderSetter();
    act(() => result.current(false));

    expect(cachedSettings()).toBeUndefined();
  });
});
