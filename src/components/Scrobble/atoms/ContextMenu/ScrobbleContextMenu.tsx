import { Trans } from 'react-i18next';

import { Dropdown } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faEllipsisH, faRedoAlt, faShoppingCart } from '@fortawesome/free-solid-svg-icons';

import { getAmznLink } from 'Constants';

import type { Scrobble } from 'utils/types/scrobble';

import './ScrobbleContextMenu.css';

interface ScrobbleContextMenuProps {
  scrobble: Scrobble;
  scrobbleAgain: () => void;
  onScrobble?: (scrobble: Scrobble) => void;
  keepScrobbleTimestamp?: boolean;
}

export function ScrobbleContextMenu({
  scrobble,
  scrobbleAgain,
  onScrobble,
  keepScrobbleTimestamp,
}: ScrobbleContextMenuProps) {
  const cloneScrobble = () => {
    onScrobble(
      keepScrobbleTimestamp
        ? scrobble
        : {
            ...scrobble,
            timestamp: undefined,
          }
    );
  };

  const hasError = scrobble.status === 'error';

  return (
    <Dropdown end>
      <Dropdown.Toggle
        button={false}
        className="btn-more btn btn-sm btn-outline border-neutral text-neutral-content transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
        data-cy="ScrobbleItem-toggle-menu"
      >
        <FontAwesomeIcon icon={faEllipsisH} />
      </Dropdown.Toggle>
      <Dropdown.Menu className="bg-base-200 z-1 w-52 p-2 shadow" data-cy="ScrobbleItem-menu">
        <Dropdown.Item
          className={hasError ? 'text-gray-500 cursor-auto' : ''}
          onClick={hasError ? undefined : scrobbleAgain}
        >
          <FontAwesomeIcon icon={faRedoAlt} className="me-2" />
          <Trans i18nKey="scrobbleAgain">Scrobble again</Trans>
        </Dropdown.Item>
        <Dropdown.Item href={getAmznLink(scrobble.artist, scrobble.album)} target="_blank" rel="noopener">
          <FontAwesomeIcon icon={faShoppingCart} className="me-2" />
          <Trans i18nKey="buyOnAmzn" />
        </Dropdown.Item>
        {onScrobble && (
          <>
            <div className="divider my-0"></div>
            <Dropdown.Item key="clone" onClick={cloneScrobble}>
              <FontAwesomeIcon icon={faCopy} className="me-2" />
              <Trans i18nKey="copyToEditor">Copy to editor</Trans>
            </Dropdown.Item>
          </>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
}
