import { useState } from 'react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserAstronaut } from '@fortawesome/free-solid-svg-icons';

import Skeleton from './Skeleton';

import type { SizeProp } from '@fortawesome/fontawesome-svg-core';
import type { AvatarSizes } from 'utils/types/avatar';

interface AvatarProps {
  alt: string;
  className?: string;
  isArtist?: boolean;
  size?: AvatarSizes;
  url: string | null;
}

type ImageStatus = 'loading' | 'loaded' | 'error';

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
  // Keyed by URL so the status resets on its own when the image changes
  const [imageStatus, setImageStatus] = useState<{ url: string | null; status: ImageStatus }>({
    url,
    status: 'loading',
  });
  const status = imageStatus.url === url ? imageStatus.status : 'loading';
  const showImage = url && status !== 'error';

  return (
    <div className={`avatar ${className}`}>
      <div
        className={`${tailwindSizes[size]} ${isArtist ? 'rounded-full' : 'mask mask-squircle'} relative bg-black/20 flex justify-center items-center`}
      >
        {showImage ? (
          <>
            {status === 'loading' && <Skeleton className="absolute inset-0 rounded-none" />}
            <img
              src={url}
              alt={alt}
              width={imgSize[size]}
              height={imgSize[size]}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`object-cover transition-opacity ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageStatus({ url, status: 'loaded' })}
              onError={() => setImageStatus({ url, status: 'error' })}
            />
          </>
        ) : (
          <FontAwesomeIcon icon={faUserAstronaut} size={iconSizes[size]} color="white" className="opacity-60" />
        )}
      </div>
    </div>
  );
}
