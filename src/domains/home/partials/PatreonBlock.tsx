import { useFeatureIsOn } from '@growthbook/growthbook-react';
import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Button, Card } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHandHoldingHeart } from '@fortawesome/free-solid-svg-icons';

import Icon from 'components/Icon';
import { useSettings } from 'hooks/useSettings';
import { useUserData } from 'hooks/useUserData';

import { PATREON_AUTH_URL } from 'Constants';

export function PatreonBlock() {
  const { settings } = useSettings();
  const { isLoggedIn } = useUserData();
  const showSubscriptionFF = useFeatureIsOn('show-subscription');
  const connectPatreonFF = useFeatureIsOn('connect-patreon');
  const showConnectButton = connectPatreonFF && !settings?.patreonId && isLoggedIn;
  const showPatreonButton = !settings?.hasActiveSubscription;

  const onPatreonClick = () => {
    ReactGA.event({
      category: 'Patreon',
      action: 'Visit Patreon',
    });
  };

  const onLinkAccount = () => {
    ReactGA.event({
      category: 'Patreon',
      action: 'Link account intent (home)',
    });
    // eslint-disable-next-line react-compiler/react-compiler
    window.location.href = PATREON_AUTH_URL;
  };

  return (
    <Card className="ows-social-support p-4 h-full bg-base-300" data-cy="SocialNetworkBlock-support">
      <Card.Body>
        <div className="flex gap-4">
          <div className="w-1/4 ows-logo flex  items-start lg:items-center mt-2 opacity-65">
            <Icon icon="support" size="4x" className="block mx-auto" />
          </div>
          <div className="w-3/4">
            <h4 className="h4">
              <Trans i18nKey={settings?.hasActiveSubscription ? 'support.thanksForSupporting' : 'support.title'}>
                Support this project
              </Trans>
            </h4>
            {!settings?.hasActiveSubscription && (
              <p className="text-base-content/70">
                <Trans i18nKey="support.copy">
                  Please consider becoming a patron to keep this site up and support development!
                </Trans>
                {showSubscriptionFF && (
                  <>
                    {' '}
                    <Link to="/subscription" className="text-secondary">
                      <Trans i18nKey="learnMore">Learn more</Trans>
                    </Link>
                  </>
                )}
              </p>
            )}

            {showPatreonButton && (
              <div className="float-right mt-2 w-full ms-2 lg:w-1/2">
                <a
                  href="https://www.patreon.com/OpenScrobbler"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onPatreonClick}
                  className="btn btn-outline btn-secondary btn-sm w-full"
                  data-cy="SocialNetworkBlock-patreon-button"
                >
                  <Trans i18nKey="support.CTA">Become a patron</Trans>
                </a>
              </div>
            )}

            {showConnectButton && (
              <Button
                variant="outline"
                color="secondary"
                size="sm"
                className="float-right mt-2 w-full lg:w-5/12 "
                data-cy="SocialNetworkBlock-patreon-connect"
                onClick={onLinkAccount}
              >
                <Trans i18nKey="support.connectAccount">Connect account</Trans>
              </Button>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
