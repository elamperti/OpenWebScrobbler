import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import { faUserFriends } from '@fortawesome/free-solid-svg-icons';

import Avatar from 'components/Avatar';
import SearchForm from 'components/SearchForm';
import TitleWithIcon from 'components/TitleWithIcon';
import useLocalStorage from 'hooks/useLocalStorage';
import { usernameIsValid } from 'utils/common';

import type { RecentUser } from 'utils/types/user';

export function ScrobbleUserSearch() {
  const navigate = useNavigate();
  const { state: locationState } = useLocation();
  const { t } = useTranslation();
  const [recentUsers] = useLocalStorage<RecentUser[]>('recentUsers', []);
  const [previousFailedSearch, setFailedSearch] = useState('');
  const [isSameUserAsBefore, setSameUserAsBefore] = useState(false);

  const searchUser = (user: string) => navigate(`/scrobble/user/${user}`);

  useEffect(() => {
    if (locationState && locationState.justFailedSearch) {
      setFailedSearch(locationState.userToSearch.toLowerCase());
      setSameUserAsBefore(true);
    }
  }, [locationState]);

  const validationMiddleware = (str = '') => {
    if (previousFailedSearch) {
      setSameUserAsBefore(str.trim().toLowerCase() === previousFailedSearch);
      if (isSameUserAsBefore) return false;
    }
    return usernameIsValid(str);
  };

  return (
    <div className="flex-1 mt-3">
      <div className="w-full md:w-10/12 lg:w-8/12 xl:w-1/2 mx-auto">
        <TitleWithIcon icon={faUserFriends} i18nKey="scrobbleFromOtherUser" className="mb-3" />
        <Trans i18nKey="findFriendCopy">Enter a last.fm username to see their last tracks</Trans>:
        <SearchForm
          onSearch={searchUser}
          ariaLabel="Username"
          autocomplete="off"
          searchCopy={t('search')}
          id="userToSearch"
          maxLength={15}
          size="lg"
          value={locationState?.userToSearch || ''}
          validator={validationMiddleware}
          feedbackMessageKey={isSameUserAsBefore ? 'userNotFound' : 'invalidUsername'}
        />
        {recentUsers.length > 0 && (
          <>
            <h3 className="h3 mt-4 mb-2">
              <Trans i18nKey="recentlySearchedUsers">Searched recently</Trans>
            </h3>
            <ul className="menu bg-base-200 rounded-box mx-2 w-auto recent-users" data-cy="RecentUsers-list">
              {recentUsers.map((recentUser) => {
                const name = typeof recentUser === 'string' ? recentUser : recentUser.name;
                const avatar = typeof recentUser === 'string' ? null : recentUser.avatar;
                return (
                  <li key={name} className="sentry-mask cursor-pointer" onClick={() => searchUser(name)}>
                    <a>
                      <Avatar url={avatar} alt={name} size="sm" className="me-2" />
                      {name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
