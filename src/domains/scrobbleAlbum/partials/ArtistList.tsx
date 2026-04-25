import ArtistCard from './ArtistCard';

import type { MouseEventHandler } from 'react';
import type { Artist } from 'utils/types/artist';

export default function ArtistList({
  artists = [],
  onClick,
}: {
  artists: Artist[];
  onClick: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <div className="flex flex-col gap-1" data-cy="ArtistList-container">
      {artists.slice(0, 20).map((artist, i) => (
        <ArtistCard artist={artist} artistId={i} key={i} onClick={onClick} className="w-full" />
      ))}
    </div>
  );
}
