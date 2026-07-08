import { act, renderHook } from '@testing-library/react';

import { createAlert as bridgeCreateAlert } from './alertBridge';
import { AlertProvider, useAlerts } from './AlertContext';

import { DEFAULT_ALERT_DURATION, PERSISTENT_ALERT_DURATION } from 'Constants';

import type { PropsWithChildren } from 'react';

const wrapper = ({ children }: PropsWithChildren) => <AlertProvider>{children}</AlertProvider>;

describe('AlertContext', () => {
  it('creates alerts with generated ids and default duration', () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    act(() => {
      result.current.createAlert({ type: 'info', message: 'Hello world' });
    });

    expect(result.current.alerts).toHaveLength(1);
    expect(result.current.alerts[0]).toMatchObject({ message: 'Hello world', duration: DEFAULT_ALERT_DURATION });
    expect(result.current.alerts[0].id).toBeDefined();
  });

  it('replaces alerts sharing the same category', () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    act(() => {
      result.current.createAlert({ type: 'info', category: 'paste', message: 'first' });
      result.current.createAlert({ type: 'info', category: 'paste', message: 'second' });
    });

    expect(result.current.alerts).toHaveLength(1);
    expect(result.current.alerts[0].message).toBe('second');
  });

  it('dismisses alerts matching the given properties', () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });
    let firstId: string;

    act(() => {
      firstId = result.current.createAlert({ type: 'info', message: 'a' });
      result.current.createAlert({ type: 'info', message: 'b' });
    });

    act(() => {
      result.current.dismissAlert({ id: firstId });
    });

    expect(result.current.alerts).toHaveLength(1);
    expect(result.current.alerts[0].message).toBe('b');
  });

  it('clears non-persistent alerts only', () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    act(() => {
      result.current.createAlert({ type: 'info', message: 'transient' });
      result.current.createAlert({ type: 'warning', message: 'sticky', duration: PERSISTENT_ALERT_DURATION });
    });

    act(() => {
      result.current.clearAlerts();
    });

    expect(result.current.alerts).toHaveLength(1);
    expect(result.current.alerts[0].message).toBe('sticky');
  });

  it('creates alerts through the bridge while mounted', () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    act(() => {
      bridgeCreateAlert({ type: 'danger', message: 'from axios' });
    });

    expect(result.current.alerts).toHaveLength(1);
    expect(result.current.alerts[0].message).toBe('from axios');
  });

  it('bridge no-ops after the provider unmounts', () => {
    const { unmount } = renderHook(() => useAlerts(), { wrapper });

    unmount();

    expect(bridgeCreateAlert({ type: 'danger', message: 'ignored' })).toBeUndefined();
  });
});
