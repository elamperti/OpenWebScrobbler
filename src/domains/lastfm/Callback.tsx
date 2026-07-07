import { useEffect, useState } from 'react';
import { useFeatureIsOn } from '@growthbook/growthbook-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import qs from 'qs';
import ReactGA from 'react-ga-neo';
import { useNavigate } from 'react-router-dom';
import Turnstile from 'react-turnstile';

import Spinner from 'components/Spinner';
import { useSettings } from 'hooks/useSettings';
import { useUserData } from 'hooks/useUserData';
import { logout } from 'utils/clients/api/methods/logout';
import { validateLastfmToken } from 'utils/clients/api/methods/validateLastfmToken';

import { CallbackView } from './CallbackView';

import { getTurnstileSiteKey, LASTFM_AUTH_URL } from 'Constants';

function logoutAndTryAgain(e) {
  e.preventDefault();
  ReactGA.event({
    category: 'Lastfm Login',
    action: 'Retry',
  });
  logout().finally(() => {
    window.location.href = LASTFM_AUTH_URL;
  });
}

export function Callback() {
  const [lastfmToken, setLastfmToken] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useUserData();
  const settings = useSettings();

  // ToDo: remove from window, used only to stub in E2E tests :(
  const turnstileSiteKey = (window.getTurnstileSiteKey ?? getTurnstileSiteKey)();
  const [turnstileLoading, setTurnstileLoaded] = useState(false);
  const [turnstileError, setTurnstileError] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const bypassTurnstile = useFeatureIsOn('bypass-turnstile');
  const turnstileReady = bypassTurnstile || !turnstileSiteKey || !!turnstileToken;

  const validation = useQuery({
    queryKey: ['lastfm', 'callback', lastfmToken],
    queryFn: () =>
      validateLastfmToken(lastfmToken, turnstileToken).then((data) => {
        if (data.success) {
          queryClient.invalidateQueries({
            queryKey: ['user'],
          });
        }
        return data;
      }),
    staleTime: Infinity,
    enabled: !!lastfmToken && turnstileReady,
  });

  useEffect(() => {
    if (!user.isReady) return;

    if (location.search && !user.isLoggedIn) {
      const queryString = qs.parse(location.search, { ignoreQueryPrefix: true });
      setLastfmToken((queryString.token as string) || '');
    } else if (!lastfmToken) {
      navigate('/', { state: { keepAlerts: true } });
    }
    // Including `navigate` in this array causes a bug in album search, see #220
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.isReady, user.isLoading, user.isLoggedIn, location.search]);

  useEffect(() => {
    // note: to prevent redirect when settings fails, add `&& settings.isSuccess`
    if (lastfmToken && user.isLoggedIn && validation.isSuccess && settings.isReady) {
      ReactGA.event({
        category: 'Lastfm Login',
        action: 'Success',
      });
      setTimeout(() => {
        navigate('/', { state: { keepAlerts: true } });
      }, 500); // This is just so the user sees everything is ok
    }
  }, [lastfmToken, user, validation, settings, navigate]);

  // Show a spinner while we check if the user is already logged in
  if (!lastfmToken) {
    return (
      <div data-cy="Callback-Spinner">
        <Spinner />
      </div>
    );
  }

  // Error conditions for each block (yes, this is awful)
  const validationFailed = validation.isError || (validation.data && validation.data.success === false);
  const userFailed =
    validation.isFetched && validation.data?.success && ((user.isReady && !user.isLoggedIn) || user.isError);
  const settingsFailed = user.isLoggedIn && settings.isError;

  if (validationFailed || userFailed || settingsFailed) {
    ReactGA.event({
      category: 'Lastfm',
      action: 'Login',
      label: validationFailed ? 'Rejected' : 'Failed',
    });
  }

  return (
    <CallbackView
      showTurnstileStep={!!turnstileSiteKey}
      turnstileStep={{
        isLoading: turnstileLoading && !turnstileToken,
        isError: turnstileError,
        isDone: !!turnstileToken,
      }}
      authStep={{
        isLoading: turnstileReady && !validation.isSuccess,
        isError: validationFailed,
        isDone: validation.data?.success,
      }}
      userStep={{
        isLoading: user.isFetching,
        isError: userFailed,
        isDone: validation.isSuccess && user.isLoggedIn,
      }}
      settingsStep={{
        isLoading: settings.isFetching,
        isError: settings.isError,
        isDone: validation.isSuccess && user.isLoggedIn && settings.isReady,
      }}
      validationError={validationFailed ? validation.data?.error : undefined}
      showGenericError={userFailed || settingsFailed}
      showTryAgain={!settingsFailed}
      tryAgainHref={LASTFM_AUTH_URL}
      onTryAgain={logoutAndTryAgain}
      turnstileSlot={
        turnstileSiteKey && !bypassTurnstile ? (
          <div className="my-3 text-center">
            <Turnstile
              style={{ maxWidth: '300px' }}
              className="mx-auto"
              sitekey={turnstileSiteKey}
              theme="dark"
              data-cy="turnstile-container"
              onLoad={() => setTurnstileLoaded(true)}
              onError={() => setTurnstileError(true)}
              onUnsupported={() => setTurnstileError(true)}
              onVerify={setTurnstileToken}
              retry="never"
              // onExpire={logoutAndTryAgain}
              action="demo"
              cData="customerdata"
            />
          </div>
        ) : null
      }
    />
  );
}
