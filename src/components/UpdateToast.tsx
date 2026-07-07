import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment } from '@fortawesome/free-regular-svg-icons';

export default function UpdateToast({ onUpdate }: { onUpdate: () => void }) {
  const reloadPage = () => {
    ReactGA.event({
      category: 'Interactions',
      action: 'SW Manual Update',
    });
    onUpdate();
  };

  return (
    <div className="alert alert-info bg-info/60 py-1 flex items-center justify-center w-auto md:min-w-160 mx-6 md:mx-auto gap-0">
      <FontAwesomeIcon icon={faComment} className="me-2 opacity-65" />
      <Trans i18nKey="updates.newVersionAvailable">
        {"There's a new version available! Please "}
        <button className="btn btn-sm btn-link px-1" onClick={reloadPage}>
          reload the page
        </button>
      </Trans>
    </div>
  );
}
