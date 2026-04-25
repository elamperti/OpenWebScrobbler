import { useContext } from 'react';

import { ScrobbleCard } from 'components/Scrobble/Card';
import Spinner from 'components/Spinner';
import { ScrobbleCloneContext } from 'domains/scrobbleSong/ScrobbleSong';

import type { ReactNode } from 'react';
import type { Scrobble } from 'utils/types/scrobble';

interface ScrobbleCardListProps {
  analyticsEventForScrobbles?: string;
  children: ReactNode;
  loading?: boolean;
  scrobbles?: Scrobble[];
}

export function ScrobbleCardList({
  analyticsEventForScrobbles,
  children,
  loading = false,
  scrobbles = [],
}: ScrobbleCardListProps) {
  const { cloneFn, setCloneFn } = useContext(ScrobbleCloneContext);

  if (loading) {
    return <Spinner />;
  }

  if (scrobbles.length === 0) {
    return children;
  }

  return (
    <div className="ScrobbleCardList">
      <div className="flex flex-col-reverse">
        {scrobbles.map((scrobble: Scrobble, i) => (
          <ScrobbleCard
            scrobble={scrobble}
            analyticsEvent={analyticsEventForScrobbles}
            cloneScrobbleTo={setCloneFn ? cloneFn : undefined}
            key={scrobble.scrobbleUUID || scrobble.id || i}
          />
        ))}
      </div>
    </div>
  );
}
