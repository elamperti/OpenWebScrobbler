import { useContext } from 'react';
import { useGrowthBook } from '@growthbook/growthbook-react';
import { useQueryClient } from '@tanstack/react-query';
import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';
import { useDispatch } from 'react-redux';

import { Dropdown } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCog, faCrown, faExternalLinkAlt, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';

import Avatar from 'components/Avatar';
import { SettingsModalContext } from 'domains/Settings/SettingsModalContext';
import { useSettings } from 'hooks/useSettings';
import { useUserData } from 'hooks/useUserData';
import { logOut } from 'store/actions/userActions';

export default function UserDropdow() {
  const dispatch = useDispatch();
  const { user } = useUserData();
  const { settings } = useSettings();
  const queryClient = useQueryClient();
  const growthbook = useGrowthBook();
  const { setSettingsModalVisible } = useContext(SettingsModalContext);

  const onLogOut = () => {
    ReactGA.event({
      category: 'Session',
      action: 'Logout',
      label: 'Intent',
    });
    logOut(dispatch)().finally(() => {
      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: ['user'],
        });
      }, 1000);

      if (growthbook?.ready) {
        const newGBAttributes = growthbook.getAttributes();
        delete newGBAttributes.id;
        newGBAttributes.loggedIn = false;
        growthbook.setAttributes(newGBAttributes);
      }
    });
  };

  if (!user) return null;

  return (
    <>
      <Dropdown data-cy="UserDropdown" hover={false} className="dropdown-end">
        <Dropdown.Toggle
          button={false}
          className="btn btn-ghost bg-transparent! border-0! h-8.25 text-base-content/70 hover:text-base-content font-medium normal-case px-2 ows-dropdown-user"
        >
          {/* ToDo: fix crown icon */}
          {settings?.hasActiveSubscription && <FontAwesomeIcon icon={faCrown} className="ows-crown" size="xs" />}
          <Avatar url={user.avatar?.md} alt={user.name} size="sm" />
          <span className="ows-username sentry-mask ms-1" data-cy="UserDropdown-username">
            {user.name}
          </span>
        </Dropdown.Toggle>
        <Dropdown.Menu className="bg-base-200 z-1 w-52 p-2 shadow">
          <Dropdown.Item href={user.url} target="_blank" rel="noopener" data-cy="UserDropdown-profileLink">
            <Trans i18nKey="viewProfile">Visit profile</Trans>
            <FontAwesomeIcon className="ms-1 text-gray-500" icon={faExternalLinkAlt} />
          </Dropdown.Item>
          <div className="divider my-0"></div>
          <Dropdown.Item onClick={() => setSettingsModalVisible(true)} data-cy="UserDropdown-settings">
            <FontAwesomeIcon icon={faCog} />
            <Trans i18nKey="settings">Settings</Trans>
          </Dropdown.Item>
          <Dropdown.Item onClick={onLogOut} data-cy="UserDropdown-logout">
            <FontAwesomeIcon icon={faSignOutAlt} />
            <Trans i18nKey="logOut">Sign out</Trans>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </>
  );
}
