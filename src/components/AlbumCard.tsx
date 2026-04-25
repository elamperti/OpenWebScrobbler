import { LazyLoadImage } from 'react-lazy-load-image-component';

import type { CSSProperties } from 'react';

import 'react-lazy-load-image-component/src/effects/opacity.css';
import './AlbumCard.css';

import { GenericAlbumIcon } from './Scrobble/atoms/GenericAlbumIcon/GenericAlbumIcon';

import type { AlbumCover, AlbumCoverSizes } from 'utils/types/album';

interface AlbumCardProps {
  artist?: string;
  background: AlbumCover;
  sizes?: AlbumCoverSizes;
  className?: string;
  interactive?: boolean;
  name?: string;
  year?: string | number;
}

export default function AlbumCard({
  background,
  sizes,
  name,
  artist,
  className = '',
  year,
  interactive = false,
}: AlbumCardProps) {
  const albumCardStyle: CSSProperties = {};
  let srcset = '';

  if (background) {
    if (sizes && background.lg) {
      srcset = `${background.sm} ${sizes.sm}w, ${background.lg} ${sizes.lg}w`;
    }
    // } else { // In the past, the background was random. Maybe someday reimplement this?
    //   albumCardStyle.backgroundColor = `hsl(${random(0, 359)},50%,30%)`;
  }

  const albumCaption = name && (
    <div className="albumCard-caption px-3 pb-2">
      {year && (
        <>
          <span className="albumCard-year badge bg-black/40 px-1.5 border-0 text-xs">{year}</span>
          <br />
        </>
      )}
      <strong className="albumCard-title">{name}</strong>
      <br />
      <span className="albumCard-artist">{artist}</span>
    </div>
  );

  const albumArt = !background?.sm ? (
    <GenericAlbumIcon showLabel={!(name || artist)} />
  ) : (
    <LazyLoadImage className="albumArt" src={background.sm} srcSet={srcset} alt={name} effect="opacity" />
  );

  return (
    <div
      className={`albumCard ${className} ${interactive && 'interactive'}`}
      data-cy="AlbumCard"
      style={albumCardStyle}
    >
      {albumArt}
      {albumCaption}
    </div>
  );
}
