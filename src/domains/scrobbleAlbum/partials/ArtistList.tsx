import { useDragScroll } from 'hooks/useDragScroll';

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
  const dragScrollProps = useDragScroll<HTMLUListElement>();

  return (
    <ul
      className="flex gap-1 overflow-x-auto pb-1 pe-12 mask-fade-end select-none [scrollbar-width:thin]"
      data-cy="ArtistList-container"
      {...dragScrollProps}
    >
      {artists.slice(0, 20).map((artist, i) => (
        <li className="shrink-0" key={i}>
          <ArtistCard artist={artist} artistId={i} onClick={onClick} />
        </li>
      ))}
    </ul>
  );
}
