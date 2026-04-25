import { LazyLoadImage } from 'react-lazy-load-image-component';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCompactDisc } from '@fortawesome/free-solid-svg-icons';

import './AlbumArt.css';

const placeholderCDIcon = <FontAwesomeIcon size="3x" icon={faCompactDisc} className="opacity-50" />;

interface AlbumArtProps {
  src?: string;
  alt?: string;
  className?: string;
}

export function AlbumArt({ src, alt, className = '' }: AlbumArtProps) {
  return (
    <div className={`albumArt ${className}`.trim()}>
      {!src ? (
        <span className="w-12 h-12 flex items-center justify-center">{placeholderCDIcon}</span>
      ) : (
        <LazyLoadImage
          className="cover rounded"
          src={src}
          alt={alt}
          placeholder={placeholderCDIcon}
          width="48"
          height="48"
          effect="opacity"
          async
        />
      )}
    </div>
  );
}
