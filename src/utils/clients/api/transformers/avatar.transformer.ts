import type { Avatar } from 'utils/types/avatar';

// The API forwards Last.fm's images as a flat list of URLs, in Last.fm's order
// (small, medium, large, extralarge) and with no size labels of their own.
const sizesByPosition = ['sm', 'md', 'lg'] as const;

export function avatarTransformer(images: any): Avatar {
  if (!Array.isArray(images) || images.length === 0) return null;

  return sizesByPosition.reduce((acc, size, index) => {
    const url = images[index];
    if (typeof url === 'string' && url) {
      acc[size] = url;
    }
    return acc;
  }, {} as Avatar);
}
