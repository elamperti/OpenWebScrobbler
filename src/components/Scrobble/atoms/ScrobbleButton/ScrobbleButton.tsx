import { useState } from 'react';
import { Trans } from 'react-i18next';

import { Button } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

import { useSettings } from 'hooks/useSettings';

import { useScrobbleAgain } from './useScrobbleAgain';

import type { Scrobble } from 'utils/types/scrobble';

interface ScrobbleButtonProps {
  scrobble: Scrobble;
  analyticsEvent?: string;
  cleanupPattern?: RegExp;
  disabled?: boolean;
}

export function ScrobbleButton({ scrobble, analyticsEvent, cleanupPattern, disabled = false }: ScrobbleButtonProps) {
  const { settings } = useSettings();
  const scrobbleAgain = useScrobbleAgain(scrobble, !!settings?.keepOriginalTimestamp, analyticsEvent, cleanupPattern);
  const [scrobbled, setScrobbled] = useState(false);

  const handleClick = () => {
    scrobbleAgain();
    setScrobbled(true);
  };

  return (
    <Button
      onClick={handleClick}
      size="sm"
      color="primary"
      variant="outline"
      data-cy="ScrobbleButton"
      disabled={disabled || scrobbled}
      className="w-20"
    >
      {scrobbled ? <FontAwesomeIcon icon={faCheck} /> : <Trans i18nKey="scrobble">Scrobble</Trans>}
    </Button>
  );
}
