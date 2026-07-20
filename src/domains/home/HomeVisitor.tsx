import { Trans, useTranslation } from 'react-i18next';

import { Button } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLastfm } from '@fortawesome/free-brands-svg-icons';
import { faLock } from '@fortawesome/free-solid-svg-icons';

import SocialNetworksBlock from './partials/SocialNetworksBlock';
import WelcomeBlock from './partials/WelcomeBlock';

const logIn = () => {
  window.location.href =
    `https://www.last.fm/api/auth/?api_key=${process.env.REACT_APP_LASTFM_API_KEY}` +
    `&cb=${window.location.protocol}//${window.location.host}/`;
};

export default function Home() {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" data-cy="HomeVisitor">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="jumbotron rounded px-3 sm:px-4 py-3 sm:py-5">
            <WelcomeBlock />
            <p className="text-center">{t('authNeeded')}</p>
            <p className="mt-1 text-lg text-center">
              <Button onClick={logIn} size="lg" className="btn-error text-white">
                <FontAwesomeIcon icon={faLastfm} color="white" /> {t('logInWithLastFm')}
              </Button>
              <small className="text-gray-500 text-sm block mt-1">
                <FontAwesomeIcon icon={faLock} /> {t('logInIsSafe')}
              </small>
            </p>
          </div>
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <div data-cy="HomeVisitor-about" className="jumbotron rounded px-3 sm:px-4 py-3 sm:py-5 ows-Home-about">
            <h4 className="h3">
              <Trans t={t} i18nKey="about.title">
                What is this?
              </Trans>
            </h4>
            <p>{t('about.description')}</p>
            <img
              src="/img/screenshot-180915-sm.webp"
              alt="Application screenshot"
              className="max-w-full hidden lg:block border border-secondary rounded mx-auto my-2"
            />
          </div>
        </div>
      </div>
      <SocialNetworksBlock />
    </>
  );
}
