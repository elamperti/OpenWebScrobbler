import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Menu, Navbar } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlayCircle } from '@fortawesome/free-regular-svg-icons';
import { faCompactDisc, faHeadphonesAlt, faList, faSignInAlt, faUserFriends } from '@fortawesome/free-solid-svg-icons';

import { useSettings } from 'hooks/useSettings';
import { useUserData } from 'hooks/useUserData';
import { BS_SIZE_SM, useBootstrapBreakpoint } from 'utils/bootstrapBreakpoints';

import LanguageSelector from './partials/LanguageSelector';
import NavigationItem from './partials/NavigationItem';
import UserDropdown from './partials/UserDropdown';

import { LASTFM_AUTH_URL } from 'Constants';

export default function Navigation() {
  const { isLoggedIn } = useUserData();
  const { settings } = useSettings();
  const location = useLocation();
  const [showUserMenu, setUserMenuVisible] = useState(true);
  const bsBreakpoint = useBootstrapBreakpoint(); // ToDo: adapt this, using Tailwind properly

  useEffect(() => {
    setUserMenuVisible(!location.pathname.includes('/lastfm/callback'));
  }, [location.pathname]);

  return (
    <>
      <Navbar
        data-cy="Navigation"
        className={`bg-surface-1 text-nowrap flex-col sm:flex-row mb-2 shadow-md shadow-grape-900 gap-0 md:gap-4 lg:gap-6 px-4 lg:px-8 ${settings?.hasActiveSubscription ? 'ows-subscriber' : ''}`}
      >
        <Navbar.Start className="w-full max-md:pt-2.5 max-md:self-start sm:w-auto block">
          <Link to="/" data-cy="Navigation-logo" className="normal-case max-sm:my-auto text-xl text-white">
            <FontAwesomeIcon icon={faHeadphonesAlt} className="hidden sm:inline me-2" />
            Open Scrobbler
          </Link>
        </Navbar.Start>
        <Navbar.Center className="grow">
          {/* ToDo: fix horizontal here not working as expected (currently: override in classname) */}
          {isLoggedIn && (
            <Menu className="flex-row px-1 max-xs:justify-center-safe">
              <NavigationItem href="/scrobble/song" i18nKey="song" icon={faPlayCircle} />
              <NavigationItem href="/scrobble/album" i18nKey="album" icon={faCompactDisc} />
              <NavigationItem href="/scrobble/user" i18nKey="otherUser" icon={faUserFriends} />
              <NavigationItem href="/scrobble/setlist" i18nKey="setlist" icon={faList} />
            </Menu>
          )}
        </Navbar.Center>
        <Navbar.End className="flex flex-row xs:flex-wrap">
          <LanguageSelector />
          {showUserMenu &&
            (isLoggedIn ? (
              <UserDropdown />
            ) : (
              <Menu horizontal={bsBreakpoint > BS_SIZE_SM} className="p-0">
                <NavigationItem external href={LASTFM_AUTH_URL} i18nKey="logIn" icon={faSignInAlt} />
              </Menu>
            ))}
        </Navbar.End>
      </Navbar>
    </>
  );
}
