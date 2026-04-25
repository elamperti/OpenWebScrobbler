import AlbumCard from 'components/AlbumCard';

import type { MouseEventHandler } from 'react';
import type { Album } from 'utils/types/album';

export default function AlbumList({
  albums = [],
  className = '',
  onClick,
}: {
  albums: Album[];
  className?: string;
  onClick: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <div
      className="listOfAlbums w-full mb-4 grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
      data-cy="AlbumList"
    >
      {albums.map((album, i) => (
        <div className={className} key={i}>
          <a href={album.url} data-album-index={i} onClick={onClick}>
            <AlbumCard
              artist={album.artist}
              name={album.name || ''}
              background={album.cover}
              sizes={album.coverSizes}
              year={album.releasedate || null}
              className="mt-4"
              interactive
            />
          </a>
        </div>
      ))}
    </div>
  );
}
