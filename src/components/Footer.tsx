import { Trans } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDiscord, faGithub, faPatreon } from '@fortawesome/free-brands-svg-icons';

import { useSettings } from 'hooks/useSettings';

import './Footer.css';

function Footer() {
  const location = useLocation();
  const { settings } = useSettings();

  return (
    <footer className="py-4">
      <div className="social flex justify-center gap-4 mb-2">
        <a
          title="GitHub"
          href="https://github.com/elamperti/openwebscrobbler"
          className="opacity-65 hover:opacity-90 transition-opacity"
        >
          <FontAwesomeIcon icon={faGithub} size="2x" color="var(--color-white)" />
        </a>
        <a
          title="Discord"
          href="https://discord.gg/SEDp6Zy"
          target="_blank"
          rel="noreferrer"
          className="opacity-65 hover:opacity-90 transition-opacity"
        >
          <FontAwesomeIcon icon={faDiscord} size="2x" color="var(--color-white)" />
        </a>
        <a
          title="Patreon"
          href="https://www.patreon.com/OpenScrobbler"
          className="opacity-65 hover:opacity-90 transition-opacity"
        >
          <FontAwesomeIcon icon={faPatreon} size="2x" color="var(--color-white)" />
        </a>
      </div>
      {!settings?.hasActiveSubscription && location.pathname !== '/' && (
        <p className="text-center mb-1">
          {/* <Trans i18nKey="footer.joinCommunity">
                You are welcome to join our community <a href="https://discord.gg/vcbprTz">on Discord</a>!
              </Trans>
              &nbsp; */}
          <Trans i18nKey="footer.supportThisProject">
            Please <a href="https://www.patreon.com/OpenScrobbler">support this project</a> on Patreon :)
          </Trans>
        </p>
      )}

      <p className="text-center">
        <Trans i18nKey="footer.specialThanks">
          {'Special thanks to all our supporters, translators and '}
          <a href="https://github.com/elamperti/OpenWebScrobbler/graphs/contributors">contributors</a>
        </Trans>
        {' ❤ '}
        <br />
        <span className="app-version">v{process.env.REACT_APP_VERSION}</span>
        {process.env.NODE_ENV === 'test' && <span className="ms-2 text-info fw-bold">TEST ENV</span>}
        {/* {' • '}
          <a href="//status.openscrobbler.com/" target="_blank" rel="noreferrer">
            Status
          </a> */}
      </p>
    </footer>
  );
}

export default Footer;
