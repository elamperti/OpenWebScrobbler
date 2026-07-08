import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock } from '@fortawesome/free-regular-svg-icons';
import { faCompactDisc, faSquare } from '@fortawesome/free-solid-svg-icons';

import { AlbumArt, ScrobbleContextMenu, ScrobbleStatusIcon, useScrobbleAgain } from 'components/Scrobble/atoms';
import { useSettings } from 'hooks/useSettings';
import { formatScrobbleTimestamp } from 'utils/datetime';
import { properCase } from 'utils/string';

import type { Scrobble } from 'utils/types/scrobble';

import './ScrobbleCard.css';

interface ScrobbleCardProps {
  scrobble: Scrobble;
  cloneScrobbleTo?: (scrobble: Scrobble) => void;
  analyticsEvent?: string;
}

export function ScrobbleCard({ scrobble, cloneScrobbleTo, analyticsEvent }: ScrobbleCardProps) {
  const { settings } = useSettings();
  const scrobbleAgain = useScrobbleAgain(scrobble, false, analyticsEvent);

  const properTitle = properCase(scrobble.title, true);

  const songFullTitle = `${properCase(scrobble.artist)} - ${properTitle}`;

  return (
    <div
      className={`ScrobbleCard group border-3 card status-${scrobble.status} bg-neutral mb-2`}
      data-cy="ScrobbleItem"
    >
      <div className="flex gap-2 flex-row p-2">
        <AlbumArt src={scrobble?.cover?.sm} alt={scrobble.album} className="" />

        {/* Main content */}
        <div className="flex-1 ms-1 grid truncate">
          <span className="song block flex-1 pe-2 truncate">{songFullTitle}</span>

          {/* Container for album info + timestamp */}
          <div className="flex gap-1 items-center min-w-0">
            {scrobble.album && (
              <small className="flex-1 text-gray-400 truncate album">
                <>
                  <FontAwesomeIcon className="me-1" icon={faCompactDisc} transform="shrink-4" mask={faSquare} />
                  {properCase(scrobble.album, true)}
                  {scrobble.albumArtist ? ` - ${properCase(scrobble.albumArtist, true)}` : ''}
                </>
              </small>
            )}
            <div className="timestamp ms-auto shrink-0 text-sm flex items-center flex-nowrap flex-row-reverse">
              <FontAwesomeIcon
                className="ms-1 relative top-px"
                transform="shrink-2"
                icon={faClock}
                color="var(--color-gray-300)"
              />
              <span>{formatScrobbleTimestamp(scrobble.timestamp, settings?.use12Hours)}</span>
            </div>
          </div>
        </div>

        {/* Right side content */}
        <div className="px-1">
          <ScrobbleContextMenu
            scrobble={scrobble}
            scrobbleAgain={scrobbleAgain}
            onScrobble={cloneScrobbleTo}
            keepScrobbleTimestamp={false}
          />
          <ScrobbleStatusIcon status={scrobble.status} />
        </div>
      </div>

      {scrobble.status === 'error' && (
        <div className="error ps-2 pe-4">
          {scrobble.errorDescription && !scrobble.errorMessage ? <Trans i18nKey={scrobble.errorDescription} /> : null}
          {scrobble.errorMessage}
        </div>
      )}
    </div>
  );
}
