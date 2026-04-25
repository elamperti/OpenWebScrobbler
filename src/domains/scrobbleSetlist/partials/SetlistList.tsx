import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import { SetlistCard } from './SetlistCard';

import type { Setlist } from 'utils/types/setlist';

export function SetlistList({ setlists, query }: { setlists: Setlist[]; query: string }) {
  if (!Array.isArray(setlists) || setlists.length === 0) {
    return (
      <div className="col-12 text-center my-4">
        <Trans i18nKey="noSetlistsFound" values={{ searchParam: query }}>
          No setlists found for <em>your search query</em>
        </Trans>
      </div>
    );
  }

  return (
    <div className="SetlistList container px-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 lg:gap-x-6 lg:gap-y-4 pt-4">
        {setlists.map((setlist) => (
          <Link key={setlist.id} to={`/scrobble/setlist/view/${setlist.id}`} className="text-decoration-none">
            <SetlistCard setlist={setlist} className={setlist.trackCount === 0 ? 'opacity-50 border-dark' : ''} />
          </Link>
        ))}
      </div>
    </div>
  );
}
