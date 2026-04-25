import Avatar from 'components/Avatar';

import type { MouseEventHandler } from 'react';
import type { Artist } from 'utils/types/artist';

import './ArtistCard.css';

const ArtistCard = ({
  artist,
  artistId,
  className = '',
  onClick,
}: {
  artist: Artist;
  artistId: number;
  className: string;
  onClick: MouseEventHandler<HTMLAnchorElement>;
}) => {
  return (
    <div className={`artistCard ${className} py-2 pe-1 rounded`} data-cy="ArtistCard">
      <a href={artist.url} className="ms-2 flex items-center" data-artist-id={artistId} onClick={onClick}>
        <Avatar url={artist.avatar?.sm} size="md" alt={artist.name} isArtist />
        <span className="artistCard-name ps-3">{artist.name}</span>
      </a>
    </div>
  );
};

export default ArtistCard;
