import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';

import { Card } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDiscord } from '@fortawesome/free-brands-svg-icons';

import './SocialNetworksBlock.css';

import { PatreonBlock } from './PatreonBlock';

export default function SocialNetworksBlock() {
  const onDiscordClick = () => {
    ReactGA.event({
      category: 'Discord',
      action: 'Join Discord intent',
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ows-SocialNetworkBlock" data-cy="SocialNetworkBlock">
      <div className="order-last md:order-first h-full">
        <Card className="ows-social-discord p-4 h-full bg-surface-2" data-cy="SocialNetworkBlock-discord">
          <Card.Body>
            <div className="flex gap-4">
              <div className="w-1/4 ows-logo flex items-start lg:items-center mt-2">
                <FontAwesomeIcon icon={faDiscord} size="4x" className="block mx-auto" />
              </div>
              <div className="w-3/4">
                <h4 className="h4">
                  <Trans i18nKey="discord.title">Join us on Discord</Trans>
                </h4>
                <p>
                  <Trans i18nKey="discord.copy">Stay connected with other music fans!</Trans>
                </p>
                <a
                  href="https://discord.gg/SEDp6Zy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onDiscordClick}
                  className="btn btn-outline mt-2 btn-secondary btn-sm float-right w-full lg:w-1/2"
                  data-cy="SocialNetworkBlock-discord-button"
                >
                  <Trans i18nKey="discord.CTA">Join Discord</Trans>
                </a>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
      <div className="h-full">
        <PatreonBlock />
      </div>
    </div>
  );
}
