import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHistory } from '@fortawesome/free-solid-svg-icons';

import { ClearHistoryButton } from 'components/ClearHistoryButton';
import EmptyScrobbleListFiller from 'components/EmptyScrobbleListFiller';
import Paginator from 'components/Paginator';
import { ScrobbleCardList } from 'components/Scrobble/CardList';
import Spinner from 'components/Spinner';
import { useToast } from 'components/Toast';
import useLocalStorage from 'hooks/useLocalStorage';
import { useScrobbleHistory } from 'hooks/useScrobbleHistory';
import { userGetProfile } from 'utils/clients/lastfm/methods/userGetProfile';
import { userGetRecentTracks } from 'utils/clients/lastfm/methods/userGetRecentTracks';

import FriendScrobbles from './partials/FriendScrobbles';
import { UserResultsHeading } from './partials/UserResultsHeading';

import { MAX_RECENT_USERS } from 'Constants';

import type { AxiosError } from 'axios';
import type { RecentUser } from 'utils/types/user';

type UserGetRecentTracksResult = Awaited<ReturnType<typeof userGetRecentTracks>>;

export function ScrobbleUserResults() {
  const { username: usernameFromParams } = useParams();
  const lowercaseUsername = usernameFromParams.toLowerCase();
  const { scrobbles: localScrobbles } = useScrobbleHistory();
  const [currentPage, setCurrentPage] = useState(1);
  const [isQueryEnabled, setQueryEnabled] = useState(true);
  const [recentUsers, setRecentUsers] = useLocalStorage<RecentUser[]>('recentUsers', []);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const { data, isLoading, isFetching, isError, error, isSuccess, isPlaceholderData } = useQuery<
    UserGetRecentTracksResult,
    AxiosError
  >({
    queryKey: ['profile', lowercaseUsername, 'scrobbles', currentPage],
    queryFn: () => userGetRecentTracks(lowercaseUsername, currentPage),
    staleTime: 1000 * 60 * 3, // minutes
    placeholderData: keepPreviousData,
    enabled: isQueryEnabled,
  });

  // Shares its cache with FriendScrobbles, so this doesn't trigger an extra request.
  const profileQuery = useQuery({
    queryKey: ['profile', lowercaseUsername, 'info'],
    queryFn: () => userGetProfile(lowercaseUsername),
    enabled: isQueryEnabled,
  });

  useEffect(() => {
    if (isSuccess && profileQuery.isSuccess) {
      const username = data?.username || '';
      if (!username) return;

      const avatar = profileQuery.data?.avatar;
      const avatarUrl = avatar?.sm ?? avatar?.md ?? null;
      const others = recentUsers.filter((user) => (typeof user === 'string' ? user : user.name) !== username);

      setRecentUsers([{ name: username, avatar: avatarUrl }, ...others].slice(0, MAX_RECENT_USERS));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess, profileQuery.isSuccess]);

  const totalPages = data?.totalPages || 1;

  // ToDo: Test this fires once per user change
  useEffect(() => {
    if (currentPage === 1 && lowercaseUsername && isSuccess) {
      ReactGA.event({
        category: 'Search',
        action: 'User',
      });
    }
  }, [currentPage, lowercaseUsername, isSuccess]);

  // Go back to the first page when the username changes
  // ToDo: add test for this
  useEffect(() => {
    setCurrentPage(1);
    setQueryEnabled(true);
  }, [usernameFromParams]);

  // Keep URL capitalization consistent with Last.fm username
  useEffect(() => {
    if (isSuccess && !isPlaceholderData && usernameFromParams !== data.username) {
      navigate(`/scrobble/user/${data.username}`, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, lowercaseUsername, isSuccess, isPlaceholderData]);

  useEffect(() => {
    if (isError) {
      const errNumber = (error?.response?.data as any)?.error;
      // 6: User not found - 17: User has a private profile
      if (errNumber === 6 || errNumber === 17) {
        addToast({
          type: 'danger',
          category: 'userSearch',
          message: errNumber === 17 ? 'userPrivateProfile' : 'userNotFound',
          errorNumber: errNumber,
        });
        navigate('/scrobble/user', {
          state: {
            userToSearch: usernameFromParams,
            justFailedSearch: true,
          },
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError]);

  return (
    <div className="lg:flex lg:flex-col lg:flex-1 lg:min-h-0">
      {/* Heading */}
      <UserResultsHeading isLoading={isLoading} userToSearch={usernameFromParams} />

      {/* Main blocks */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:flex-1 lg:min-h-0 lg:grid-rows-[minmax(0,1fr)]">
        {/* Friend user data and scrobbles */}
        <div className="md:col-span-7 mb-4 lg:mb-0 lg:flex lg:flex-col lg:min-h-0">
          {isLoading && <Spinner />}
          {data && (
            <>
              <FriendScrobbles
                key={currentPage}
                loading={isFetching}
                username={data.username}
                scrobbles={data.scrobbles}
              />
              {!isLoading && totalPages > 1 && (
                <Paginator pageCount={totalPages} currentPage={currentPage} onPageChange={setCurrentPage} />
              )}
            </>
          )}
        </div>

        {/* Own profile history (sidebar) */}
        <div className="md:col-span-5 lg:flex lg:flex-col lg:min-h-0">
          <div className="flex flex-row justify-between mb-2 lg:shrink-0">
            <h4>
              <FontAwesomeIcon icon={faHistory} /> <Trans i18nKey="yourHistory">Your history</Trans>
            </h4>
            <ClearHistoryButton />
          </div>
          <div className="ScrobbleList-container lg:grow lg:min-h-0 lg:overflow-y-auto lg:mask-b-from-90% lg:mask-b-to-95% lg:pb-8 lg:pe-3">
            <ScrobbleCardList scrobbles={localScrobbles}>
              <EmptyScrobbleListFiller />
            </ScrobbleCardList>
          </div>
        </div>
      </div>
    </div>
  );
}
