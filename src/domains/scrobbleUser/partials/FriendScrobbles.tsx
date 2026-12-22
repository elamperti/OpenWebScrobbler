import { useQuery } from '@tanstack/react-query';
import { Trans } from 'react-i18next';

import { Checkbox } from 'react-daisyui';

import { TurnstileWrapper } from 'components/Captcha';
import { ScrobbleList } from 'components/Scrobble';
import { useKeepOriginalTimestamp } from 'hooks/useKeepOriginalTimestamp';
import { useSettings } from 'hooks/useSettings';
import { userGetProfile } from 'utils/clients/lastfm/methods/userGetProfile';

import RefreshProfileButton from './RefreshProfile';
import UserCard from './UserCard';

import type { Scrobble } from 'utils/types/scrobble';

export default function FriendScrobbles({
  username,
  scrobbles,
  loading = false,
}: {
  username: string;
  scrobbles: Scrobble[];
  loading: boolean;
}) {
  const { settings } = useSettings();
  const setKeepOriginalTimestamp = useKeepOriginalTimestamp();
  const lowercaseUsername = username.toLowerCase();

  // ToDo: move this query to UserCard
  const friendProfileQuery = useQuery({
    queryKey: ['profile', lowercaseUsername, 'info'],
    queryFn: () => userGetProfile(lowercaseUsername),
  });

  if (friendProfileQuery.isLoading) return null;

  const dataIsReady = !friendProfileQuery.isFetching && scrobbles && scrobbles.length > 0;

  return (
    <>
      <div className="UserCard-container rect flex flex-wrap mx-0 pb-3 lg:shrink-0">
        <div className="w-full sm:w-2/3 flex items-center">
          {friendProfileQuery.isSuccess && (
            <UserCard user={friendProfileQuery.data} name={username} isHeading withLinkToProfile />
          )}
        </div>
        <div className="w-full sm:w-1/3 flex px-3 mb-2 flex-1 self-start mt-6 me-2 justify-end">
          <RefreshProfileButton username={lowercaseUsername} />
        </div>
        {dataIsReady && (
          <div className="w-full px-3">
            <label className="cursor-pointer label justify-start gap-4">
              <Checkbox
                id="keepOriginalTimestamp"
                checked={settings?.keepOriginalTimestamp}
                disabled={!settings}
                onChange={(event) => setKeepOriginalTimestamp(event.target.checked)}
              />
              <span className="label-text">
                <Trans i18nKey="keepOriginalTimestamp" />
              </span>
            </label>
          </div>
        )}
      </div>
      <div
        className={`ScrobbleList-container with-gradient lg:grow lg:min-h-0 lg:overflow-y-auto lg:mask-b-from-90% lg:mask-b-to-95% lg:pb-8 lg:pe-3${loading ? ' opacity-50' : ''}`}
        data-cy="FriendScrobbles-ScrobbleList"
      >
        <TurnstileWrapper action="scrobble-user" className="mb-2" />
        <ScrobbleList
          variant="button"
          analyticsEvent="Scrobble from user"
          scrobbles={scrobbles}
          empty={
            <div className="mt-3 text-center">
              <Trans i18nKey="noSongsScrobbled">This user hasn&apos;t scrobbled anything yet!</Trans>
            </div>
          }
        />
      </div>
    </>
  );
}
