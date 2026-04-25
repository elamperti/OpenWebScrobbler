import { Trans } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faBolt, faGuitar } from '@fortawesome/free-solid-svg-icons';

export function EmptySetlistMessage() {
  const navigate = useNavigate();

  const goBack = (e) => {
    e.preventDefault();
    navigate(-1);
  };

  return (
    <div className="row">
      <div className="col-12 text-center mt-8">
        <FontAwesomeIcon
          icon={faBolt}
          transform="shrink-5 down-2 left-2 rotate-120"
          className="opacity-60"
          mask={faGuitar}
          size="4x"
        />
        <p className="mt-2">
          <Trans i18nKey="emptySetlist">This setlist seems to be empty.</Trans>
        </p>
        <a href="/scrobble/album" onClick={goBack} className="my-2 btn btn-ghost border-1">
          <FontAwesomeIcon icon={faArrowLeft} /> <Trans i18nKey="goBack">Go back</Trans>
        </a>
      </div>
    </div>
  );
}
