import AlbumCard from 'components/AlbumCard';

import BottomFade from './BottomFade';

import type { MouseEventHandler } from 'react';
import type { Album } from 'utils/types/album';

export default function AlbumList({
  albums = [],
  onClick,
}: {
  albums: Album[];
  onClick: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <div>
      <div
        className="listOfAlbums w-full grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
        data-cy="AlbumList"
      >
        {albums.map((album, i) => (
          <div key={i}>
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
      {/* It rests below the last row, so it only covers cards while there are more to scroll to */}
      <BottomFade className="sticky bottom-0" />
    </div>
  );
}
