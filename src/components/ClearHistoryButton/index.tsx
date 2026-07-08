import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';

import { Button } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt } from '@fortawesome/free-regular-svg-icons';

import { useScrobbleHistory } from 'hooks/useScrobbleHistory';

export function ClearHistoryButton() {
  const { scrobbles, clearHistory: clearScrobbleHistory } = useScrobbleHistory();
  const isThereAnyHistory = scrobbles.length > 0;

  const clearHistory = () => {
    ReactGA.event({
      category: 'History',
      action: 'Clear',
    });
    clearScrobbleHistory();
  };

  return (
    <Button
      disabled={!isThereAnyHistory}
      className="btn-ghost text-gray-400 me-1 hover:text-white focus:text-white border-0"
      size="sm"
      color="error"
      onClick={clearHistory}
    >
      <Trans i18nKey="clearHistory">Clear history</Trans>
      <FontAwesomeIcon icon={faTrashAlt} className="ms-1" />
    </Button>
  );
}
