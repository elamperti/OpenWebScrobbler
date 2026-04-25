import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import { Button } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt } from '@fortawesome/free-regular-svg-icons';

import { clearListOfScrobbles } from 'store/actions/scrobbleActions';

import type { RootState } from 'store';

export function ClearHistoryButton() {
  const dispatch = useDispatch();
  const isThereAnyHistory = useSelector((state: RootState) => state.scrobbles.list).length > 0;

  const clearHistory = () => {
    ReactGA.event({
      category: 'History',
      action: 'Clear',
    });
    dispatch(clearListOfScrobbles());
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
