import { LazyLoadImage } from 'react-lazy-load-image-component';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserAstronaut } from '@fortawesome/free-solid-svg-icons';

import type { SizeProp } from '@fortawesome/fontawesome-svg-core';
import type { AvatarSizes } from 'utils/types/avatar';

interface AvatarProps {
  alt: string;
  className?: string;
  isArtist?: boolean;
  size?: AvatarSizes;
  url: string | null;
}

const iconSizes: Record<AvatarSizes, SizeProp> = {
  lg: '4x',
  md: '2x',
  sm: '1x',
};

const imgSize: Record<AvatarSizes, number> = {
  sm: 32,
  md: 64,
  lg: 128,
};

const tailwindSizes: Record<AvatarSizes, string> = {
  sm: 'w-8 h-8',
  md: 'w-16 h-16',
  lg: 'w-32 h-32',
};

export default function Avatar({ alt = '', className = '', isArtist = false, size = 'sm', url = null }: AvatarProps) {
  return (
    <div className={`avatar ${className}`}>
      <div
        className={`${tailwindSizes[size]} ${isArtist ? 'rounded' : 'mask mask-squircle'} bg-black/20 flex justify-center items-center`}
      >
        {url ? (
          <LazyLoadImage src={url} alt={alt} width={imgSize[size]} height={imgSize[size]} />
        ) : (
          <FontAwesomeIcon icon={faUserAstronaut} size={iconSizes[size]} color="white" className="opacity-60" />
        )}
      </div>
    </div>
  );
}
