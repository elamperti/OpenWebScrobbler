import { act, fireEvent, render, screen } from '@testing-library/react';
import i18n from 'i18next';
import ReactGA from 'react-ga-neo';
import { initReactI18next } from 'react-i18next';

import { ToastProvider, ToastViewport } from 'components/Toast';
import { TOAST_FADE_OUT_MS } from 'components/Toast/constants';
import { useUserData } from 'hooks/useUserData';

import en from '../../public/locales/en.json';
import SpotifyExpiryToast from './SpotifyExpiryToast';

import type { Mock } from 'vitest';

vi.mock('hooks/useUserData');
vi.mock('react-ga-neo', () => ({ default: { event: vi.fn() } }));

const HOUR = 60 * 60 * 1000;
const RECONNECT_EVENT = { category: 'Spotify', action: 'Reconnect Spotify intent' };
const DISMISS_EVENT = { category: 'Spotify', action: 'Dismiss reconnect notice' };

// Local time components keep calendar days stable in any timezone
const NOW = new Date(2026, 6, 5, 12, 0);
const expiryIn = (days: number, hour = 12) => new Date(2026, 6, 5 + days, hour).toISOString();

function mockUser(spotifyExpiryEstimate: string | null, status = {}) {
  (useUserData as Mock).mockReturnValue({
    user: { id: '1', name: 'Stevie Nicks', avatar: null, spotifyExpiryEstimate },
    isLoggedIn: true,
    isReady: true,
    ...status,
  });
}

const app = () => (
  <ToastProvider>
    <SpotifyExpiryToast />
    <ToastViewport />
  </ToastProvider>
);

const finishFadeOut = () => act(() => vi.advanceTimersByTime(TOAST_FADE_OUT_MS));
const clickClose = () => fireEvent.click(screen.getByLabelText('Dismiss notification'));
const clickReconnect = () => fireEvent.click(screen.getByRole('link', { name: 'Reconnect' }));

describe('SpotifyExpiryToast', () => {
  beforeAll(async () => {
    await i18n.use(initReactI18next).init({ lng: 'en', resources: { en: { translation: en } } });
  });

  beforeEach(() => {
    const entries = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
    });
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each([
    [0, 'expires today.'],
    [1, 'expires in 1 day.'],
    [5, 'expires in 5 days.'],
    [10, 'expires in 10 days.'],
  ])('warns when the connection expires in %i days', (days, copy) => {
    mockUser(expiryIn(days, 23));
    render(app());

    expect(screen.getByRole('alert')).toHaveTextContent("Don't miss out!");
    expect(screen.getByRole('alert')).toHaveTextContent(copy);
  });

  it.each([
    ['expires in more than 10 days', expiryIn(11, 0)],
    ['has already expired', expiryIn(0, 11)],
    ['does not exist', null],
    ['has an invalid date', 'not-a-date'],
  ])('stays hidden when the connection %s', (_, expiry) => {
    mockUser(expiry);
    render(app());

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([
    ['the profile is not fresh yet', { isReady: false }],
    ['the user is logged out', { isLoggedIn: false }],
  ])('stays hidden when %s', (_, status) => {
    mockUser(expiryIn(5), status);
    render(app());

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('remains visible until the user acts on it', () => {
    mockUser(expiryIn(5));
    render(app());

    act(() => vi.advanceTimersByTime(HOUR));

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('keeps the same toast through a profile refetch', () => {
    mockUser(expiryIn(5));
    const { rerender } = render(app());
    const toast = screen.getByRole('alert');

    mockUser(expiryIn(5), { isReady: false });
    rerender(app());
    mockUser(expiryIn(5));
    rerender(app());

    expect(screen.getByRole('alert')).toBe(toast);
  });

  it('goes away silently once the connection is renewed', () => {
    mockUser(expiryIn(5));
    const { rerender } = render(app());
    expect(screen.getByRole('alert')).toBeInTheDocument();

    mockUser(expiryIn(180));
    rerender(app());
    finishFadeOut();

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(ReactGA.event).not.toHaveBeenCalled();
  });

  it('links to the Last.fm applications page in a new tab', () => {
    mockUser(expiryIn(5));
    render(app());

    const link = screen.getByRole('link', { name: 'Reconnect' });
    expect(link).toHaveAttribute('href', 'https://www.last.fm/settings/applications');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.querySelector('svg')).toBeInTheDocument();
  });

  it.each([
    ['Reconnect is clicked twice', clickReconnect, RECONNECT_EVENT],
    ['Reconnect is clicked right after the X', clickClose, DISMISS_EVENT],
  ])('tracks only the first interaction when %s', (_, interact, event) => {
    mockUser(expiryIn(5));
    render(app());

    interact();
    clickReconnect(); // still on screen while fading out

    expect((ReactGA.event as unknown as Mock).mock.calls).toEqual([[event]]);
  });

  it.each([
    ['reconnecting', clickReconnect, RECONNECT_EVENT],
    ['closing it', clickClose, DISMISS_EVENT],
  ])('hides, tracks and snoozes for 24 hours after %s', (_, interact, event) => {
    mockUser(expiryIn(5));
    const { unmount } = render(app());

    interact();
    finishFadeOut();

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect((ReactGA.event as unknown as Mock).mock.calls).toEqual([[event]]);
    unmount();

    vi.setSystemTime(NOW.getTime() + 23 * HOUR);
    const secondVisit = render(app());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    secondVisit.unmount();

    vi.setSystemTime(NOW.getTime() + 25 * HOUR);
    render(app());
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
