import ReactGA from 'react-ga-neo';

import { cleanTitleWithPattern } from 'domains/scrobbleAlbum/CleanupContext';
import { useCaptcha } from 'hooks/useCaptcha';
import { useScrobbleHistory } from 'hooks/useScrobbleHistory';

import type { Scrobble } from 'utils/types/scrobble';

export function useScrobbleAgain(
  scrobble: Scrobble,
  useOriginalTimestamp: boolean,
  analyticsEvent = 'Scrobble again',
  cleanupPattern?: RegExp
) {
  const { enqueue } = useScrobbleHistory();
  const { getCaptchaToken } = useCaptcha();

  return () => {
    ReactGA.event({
      category: 'Interactions',
      action: analyticsEvent,
    });
    enqueue(
      [
        {
          ...scrobble,
          title: cleanTitleWithPattern(scrobble.title, cleanupPattern),
          timestamp: useOriginalTimestamp ? scrobble.timestamp : new Date(),
        },
      ],
      getCaptchaToken
    );
  };
}
