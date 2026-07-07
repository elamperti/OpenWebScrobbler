import { createContext, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ReactGA from 'react-ga-neo';
import { Trans } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import { Badge } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlayCircle } from '@fortawesome/free-regular-svg-icons';
import { faCompactDisc, faHistory, faUserAstronaut } from '@fortawesome/free-solid-svg-icons';

import { ClearHistoryButton } from 'components/ClearHistoryButton';
import Container from 'components/Container';
import EmptyScrobbleListFiller from 'components/EmptyScrobbleListFiller';
import { ScrobbleCardList } from 'components/Scrobble/CardList';
import { TabItem, Tabs } from 'components/Tabs';
import TitleWithIcon from 'components/TitleWithIcon';
import { useUserData } from 'hooks/useUserData';
import { scrobbleCounterEnabled } from 'store/actions/scrobbleActions';

import { LastFmProfileHistory } from './partials/LastFmProfileHistory';
import { SongForm } from './SongForm';

import type { FC } from 'react';
import type { RootState } from 'store';

type SidebarTab = 'history' | 'userProfile';

export const ScrobbleCloneContext = createContext({
  cloneFn: () => {},
  setCloneFn: undefined,
});

export const ScrobbleSong: FC = () => {
  const [activeTab, setActiveTab] = useState<SidebarTab>('history');
  const [cloneReceiver, setCloneReceiver] = useState(undefined);
  const localScrobbles = useSelector((state: RootState) => state.scrobbles.list);
  const unreadScrobbles = useSelector((state: RootState) => state.scrobbles.unreadCount);
  const { user } = useUserData();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const hasUsername = !!user?.name;

  const goToHistoryTab = () => {
    if (activeTab !== 'history') {
      dispatch(scrobbleCounterEnabled(false));
      setActiveTab('history');
      ReactGA.event({
        category: 'Tabs',
        action: 'History',
      });
    }
  };

  const goToProfileTab = () => {
    if (activeTab !== 'userProfile') {
      dispatch(scrobbleCounterEnabled(true));
      setActiveTab('userProfile');
      ReactGA.event({
        category: 'Tabs',
        action: 'My profile',
      });
    } else {
      // Same tab, refresh data!
      queryClient.invalidateQueries({
        queryKey: ['profile', user.name, 'scrobbles', 1],
      });
    }
  };

  return (
    <ScrobbleCloneContext.Provider value={{ cloneFn: cloneReceiver, setCloneFn: setCloneReceiver }}>
      <div
        className="grid lg:grid-flow-col xl:flex auto-cols-[12fr] gap-4 md:flex-1 md:min-h-0 md:grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:items-start xl:items-start"
        data-cy="ScrobbleSong"
      >
        <Container className="lg:col-span-8 xl:grow">
          <TitleWithIcon icon={faPlayCircle} i18nKey="scrobbleSongs" className="mb-3 sm:mb-4 text-2xl" />
          <SongForm />
        </Container>
        <Container className="lg:w-125 flex flex-col justify-start h-full max-h-full overflow-y-hidden">
          <div className="flex items-center gap-2">
            <Tabs
              activeTab={activeTab}
              onTabChange={(id) => (id === 'history' ? goToHistoryTab() : goToProfileTab())}
              className="grow"
            >
              <TabItem id="history" className="pe-2 ps-3" data-cy="ScrobbleSong-history-tab">
                <FontAwesomeIcon icon={faHistory} />
                <span className="ps-1 pe-2">
                  <Trans i18nKey="history">History</Trans>
                </span>
                {unreadScrobbles > 0 && <Badge color="secondary">{unreadScrobbles}</Badge>}
              </TabItem>
              <TabItem
                id="userProfile"
                className="pe-2 ps-3"
                disabled={!hasUsername}
                data-cy="ScrobbleSong-profile-tab"
              >
                <FontAwesomeIcon icon={hasUsername ? faUserAstronaut : faCompactDisc} spin={!hasUsername} />
                <span className="ps-2">
                  <Trans i18nKey="yourProfile">Your profile</Trans>
                </span>
              </TabItem>
            </Tabs>
            {activeTab === 'history' && (
              <div className="h-10">
                <ClearHistoryButton />
              </div>
            )}
          </div>

          <div className="grow min-h-0 h-full max-h-full overflow-y-auto md:overflow-y-scroll md:min-h-0 mask-b-from-90% mask-b-to-95% pb-8 pt-2 pe-3">
            {activeTab === 'history' && (
              <ScrobbleCardList scrobbles={localScrobbles}>
                <EmptyScrobbleListFiller />
              </ScrobbleCardList>
            )}
            {activeTab === 'userProfile' && user?.name && (
              <LastFmProfileHistory username={user.name} enabled={activeTab === 'userProfile'} />
            )}
          </div>
        </Container>
      </div>
    </ScrobbleCloneContext.Provider>
  );
};
