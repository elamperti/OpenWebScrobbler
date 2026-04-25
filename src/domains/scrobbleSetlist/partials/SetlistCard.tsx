import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Card } from 'react-daisyui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faUser } from '@fortawesome/free-solid-svg-icons';

import type { Setlist } from 'utils/types/setlist';

export function SetlistCard({
  setlist,
  className = '',
  linkArtist = false,
}: {
  setlist: Setlist;
  className?: string;
  linkArtist?: boolean;
}) {
  const { t } = useTranslation();
  const shortMonth = t('dates.months.short', { returnObjects: true })[setlist.date.getMonth()];

  const ArtistInfo = (
    <>
      <FontAwesomeIcon icon={faUser} className="me-2" />
      {setlist.artist}
    </>
  );

  return (
    <Card className={`${className} bg-base-200 p-2`}>
      <Card.Body className="flex flex-row gap-4 px-1">
        <div className="w-1/4 calendar-thing text-center bg-neutral rounded-lg py-1" style={{ whiteSpace: 'nowrap' }}>
          <span className="month text-sm leading-none relative uppercase" style={{ top: '0.2em' }}>
            {shortMonth}
          </span>
          <span className="day block text-4xl leading-none font-bold py-0 my-0 text-white">
            {setlist.date.getDate()}
          </span>
          <small className="year text-sm">{setlist.date.getFullYear()}</small>
        </div>
        <div className="w-3/4">
          <h3 className="text-lg pt-1 truncate text-white">{setlist.venue.name}</h3>
          <span className="block truncate">
            {linkArtist ? (
              <Link to={`/scrobble/setlist/search/${encodeURIComponent(setlist.artist)}`} className="no-underline">
                {ArtistInfo}
              </Link>
            ) : (
              ArtistInfo
            )}
          </span>
          <small>
            <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" />
            {setlist.venue.city}
            {setlist.venue.state ? `, ${setlist.venue.state}` : ''} <span>({setlist.venue.country})</span>
          </small>
        </div>
      </Card.Body>
    </Card>
  );
}
