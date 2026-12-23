import Avatar from 'components/Avatar';

import type { MouseEventHandler } from 'react';
import type { Artist } from 'utils/types/artist';

const ArtistCard = ({
  artist,
  artistId,
  onClick,
}: {
  artist: Artist;
  artistId: number;
  onClick: MouseEventHandler<HTMLAnchorElement>;
}) => {
  return (
    <div className="w-24 rounded-lg transition-colors hover:bg-white/10" data-cy="ArtistCard">
      <a
        href={artist.url}
        className="flex flex-col items-center gap-2 p-2 text-center hover:no-underline"
        title={artist.name}
        data-artist-id={artistId}
        draggable={false}
        onClick={onClick}
      >
        <Avatar url={artist.avatar?.sm} size="md" alt="" isArtist />
        <span className="line-clamp-2 min-h-8 w-full text-xs text-base-content wrap-break-word">{artist.name}</span>
      </a>
    </div>
  );
};

export default ArtistCard;
