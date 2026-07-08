import { Suspense, useEffect, useState } from 'react';
import { useGrowthBook } from '@growthbook/growthbook-react';
import * as Sentry from '@sentry/react';
import { find } from 'lodash-es';
import qs from 'qs';
import { useTranslation } from 'react-i18next';
import lazyWithPreload from 'react-lazy-with-preload';
import { useLocation, useNavigate } from 'react-router-dom';
import Routes from 'Routes';
import { useRegisterSW } from 'virtual:pwa-register/react';

import { Theme } from 'react-daisyui';

import AlertZone, { AlertProvider } from 'components/AlertZone';
import AnalyticsListener from 'components/AnalyticsListener';
import { CaptchaContext } from 'components/Captcha/CaptchaContext';
import Footer from 'components/Footer';
import Navigation from 'components/Navigation';
import Spinner from 'components/Spinner';
import { ToastProvider, ToastViewport } from 'components/Toast';
import UpdateToast from 'components/UpdateToast';
import { SettingsModalContext } from 'domains/Settings/SettingsModalContext';
import { useLanguage } from 'hooks/useLanguage';
import { ScrobbleHistoryProvider } from 'hooks/useScrobbleHistory';
import { useUserData } from 'hooks/useUserData';
import { interceptAxios } from 'utils/axios';
import { fallbackLng, languageList } from 'utils/i18n';

const SettingsModal = lazyWithPreload(() => import('domains/Settings'));

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const growthbook = useGrowthBook();
  const { setLanguage } = useLanguage();
  const { isLoggedIn, user } = useUserData();
  const serviceWorker = useRegisterSW();

  // This is used to trigger a suspense while i18n is loading
  const { ready: i18nReady } = useTranslation();

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');

  useEffect(() => {
    if (growthbook && growthbook.ready === false) {
      growthbook.loadFeatures();
    }
  }, [growthbook]);

  useEffect(() => {
    // Things break if this interceptor is applied more than once!
    interceptAxios();
  }, []);

  useEffect(() => {
    const queryString = qs.parse(location.search, { ignoreQueryPrefix: true });

    if (location.search && !isLoggedIn) {
      const token = queryString.token || null;
      if (token) {
        // Redirect to callback handler, keep alerts
        navigate(`/lastfm/callback/?token=${token}`, { replace: true, state: { keepAlerts: true } });
      }
    }

    // ToDo: Move this to a better place
    if (queryString.hl) {
      if (
        find(languageList, { code: queryString.hl }) ||
        Object.prototype.hasOwnProperty.call(fallbackLng, queryString.hl)
      ) {
        setLanguage(queryString.hl.toString());
      }
    }
    // Including `navigate` in this array causes a bug in album search, see #220
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, location.search]);

  useEffect(() => {
    if (process.env.REACT_APP_SENTRY_DSN && Sentry.isInitialized()) {
      if (user?.name) {
        Sentry.setUser({
          username: user.name,
          ip: '{{auto}}',
        });
      } else {
        Sentry.setUser(null);
      }
    }
  }, [user]);

  const LoadingSpinner = (
    <div className="flex h-screen w-full items-center">
      <Spinner noTranslation={!i18nReady} />
    </div>
  );

  return (
    <Suspense fallback={LoadingSpinner}>
      <Theme dataTheme="ows" className="flex flex-col gap-4 min-h-screen lg:h-screen ows-main-bg">
        <AlertProvider>
          <ScrobbleHistoryProvider>
            <ToastProvider>
              <SettingsModalContext.Provider value={{ isOpen: modalIsOpen, setSettingsModalVisible: setModalIsOpen }}>
                {isLoggedIn && <SettingsModal />}
                <Navigation />
              </SettingsModalContext.Provider>
              {serviceWorker.needRefresh[0] && <UpdateToast onUpdate={serviceWorker.updateServiceWorker} />}
              <div className="flex flex-col flex-1 min-h-0 lg:overflow-y-auto">
                {process.env.REACT_APP_ANALYTICS_CODE && <AnalyticsListener />}
                <AlertZone />
                <main className="container mx-auto w-full px-4 lg:flex lg:flex-col lg:flex-1 lg:min-h-0 mb-6">
                  <CaptchaContext.Provider value={{ captchaToken, setCaptchaToken }}>
                    <Routes />
                  </CaptchaContext.Provider>
                </main>
              </div>
              <Footer />
              <ToastViewport />
            </ToastProvider>
          </ScrobbleHistoryProvider>
        </AlertProvider>
      </Theme>
    </Suspense>
  );
}

export default App;
