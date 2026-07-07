import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faQuestion, faUserAstronaut } from '@fortawesome/free-solid-svg-icons';

export default function EmptyScrobbleListFiller() {
  return (
    <div className="bg-base-200 rounded flex flex-col items-center justify-center p-4">
      <div className="flex mb-2 opacity-50">
        <FontAwesomeIcon icon={faUserAstronaut} color="var(--color-accent-300)" size="6x" />
        <FontAwesomeIcon icon={faQuestion} color="var(--color-accent-300)" size="2x" transform="shrink-4" />
      </div>
      <strong>
        <Trans i18nKey="noSongsScrobbled">No songs scrobbled yet!</Trans>
      </strong>
      <br />
      <span className="text-base-content/70">
        <Trans i18nKey="songsWillAppearHere">Tracks will appear here once you scrobble them.</Trans>
      </span>
    </div>
  );
}
