import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trans } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHistory, faList } from '@fortawesome/free-solid-svg-icons';

import { ClearHistoryButton } from 'components/ClearHistoryButton';
import EmptyScrobbleListFiller from 'components/EmptyScrobbleListFiller';
import { ScrobbleCardList } from 'components/Scrobble/CardList';
import Spinner from 'components/Spinner';
import TitleWithIcon from 'components/TitleWithIcon';
import { getSetlistById } from 'utils/clients/api/methods/setlistGetById';

import SetlistViewer from './partials/SetlistViewer';

import type { RootState } from 'store';

export function ScrobbleSetlistView() {
  const params = useParams();
  const [setlistId, setSetlistId] = useState('');
  const scrobbles = useSelector((state: RootState) => state.scrobbles.list);

  // This extracts the search parameter from the URL
  useEffect(() => {
    setSetlistId(decodeURIComponent(params?.setlistId || '').toLowerCase());
  }, [params]);

  const { data, isLoading } = useQuery({
    queryKey: ['setlist', 'view', setlistId],
    queryFn: () => {
      return getSetlistById(setlistId);
    },
    enabled: !!setlistId,
  });

  return (
    <>
      <TitleWithIcon icon={faList} i18nKey="scrobbleSetlist" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-12">
        <div className="md:col-span-7 mb-6">{isLoading || !data ? <Spinner /> : <SetlistViewer setlist={data} />}</div>
        <div className="md:col-span-5">
          <div className="flex flex-row justify-between">
            <h4>
              <FontAwesomeIcon icon={faHistory} /> <Trans i18nKey="yourHistory" />
            </h4>
            <ClearHistoryButton />
          </div>
          <div className="ScrobbleList-container">
            <ScrobbleCardList scrobbles={scrobbles}>
              <EmptyScrobbleListFiller />
            </ScrobbleCardList>
          </div>
        </div>
      </div>
    </>
  );
}
