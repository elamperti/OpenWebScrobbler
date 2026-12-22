import { useEffect, useRef } from 'react';
import { differenceInCalendarDays, isFuture } from 'date-fns';
import { loadFromLocalStorage, saveToLocalStorage } from 'localstorage';
import ReactGA from 'react-ga-neo';
import { useTranslation } from 'react-i18next';

import Icon from 'components/Icon';
import { useToast } from 'components/Toast';
import { useUserData } from 'hooks/useUserData';

import {
  LASTFM_APPLICATIONS_URL,
  LASTFM_EXPIRY_RECONNECT_DAYS,
  LASTFM_EXPIRY_SNOOZE_PERIOD,
  PERSISTENT_ALERT_DURATION,
} from 'Constants';

const CLOSED_AT_KEY = 'spotifyExpiryToastClosedAt';

const daysUntil = (date: Date) => differenceInCalendarDays(date, new Date());

function isExpiringSoon(expiry?: string | null) {
  if (!expiry) return false;
  const expiryDate = new Date(expiry);
  return isFuture(expiryDate) && daysUntil(expiryDate) <= LASTFM_EXPIRY_RECONNECT_DAYS;
}

function isSnoozed() {
  const closedAt = Number(loadFromLocalStorage(CLOSED_AT_KEY));
  return Date.now() - closedAt < LASTFM_EXPIRY_SNOOZE_PERIOD;
}

function ExpiryMessage({ expiry, onReconnect }: { expiry: string; onReconnect: () => void }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2">
      <span>{t('spotifyExpiry.message', { count: daysUntil(new Date(expiry)) })}</span>
      <a
        href={LASTFM_APPLICATIONS_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onReconnect}
        className="btn btn-xs btn-outline btn-info self-end"
      >
        {t('spotifyExpiry.reconnect')}
        <Icon icon="externalLink" />
      </a>
    </div>
  );
}

/** Warns users whose Spotify connection on Last.fm is about to expire. Renders through the toast system. */
export default function SpotifyExpiryToast() {
  const { user, isLoggedIn, isReady } = useUserData();
  const { addToast, dismissToast } = useToast();
  const openToastId = useRef<string | null>(null);
  const expiry = user?.spotifyExpiryEstimate;

  useEffect(() => {
    // The stored profile may predate a reconnection, so wait for fresh data
    if (!isReady) return;

    const hideToast = () => {
      if (openToastId.current) dismissToast(openToastId.current);
      openToastId.current = null;
    };

    if (!isLoggedIn || !isExpiringSoon(expiry)) {
      hideToast();
      return;
    }

    if (openToastId.current || isSnoozed()) return;

    const trackAndSnooze = (action: string) => {
      ReactGA.event({ category: 'Spotify', action });
      saveToLocalStorage(CLOSED_AT_KEY, String(Date.now()));
    };

    openToastId.current = addToast({
      type: 'info',
      category: 'spotifyExpiry',
      duration: PERSISTENT_ALERT_DURATION,
      title: 'spotifyExpiry.title',
      rawMessage: (
        <ExpiryMessage
          expiry={expiry}
          onReconnect={() => {
            if (!openToastId.current) return; // already closing
            trackAndSnooze('Reconnect Spotify intent');
            hideToast();
          }}
        />
      ),
      onDismiss: () => {
        trackAndSnooze('Dismiss reconnect notice');
        openToastId.current = null;
      },
    });
  }, [expiry, isLoggedIn, isReady, addToast, dismissToast]);

  return null;
}
