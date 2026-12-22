import { avatarTransformer } from './avatar.transformer';

import type { User } from 'utils/types/user';

export function userTransformer(raw: any) {
  const username = raw?.user?.name || '';

  return {
    user: {
      id: raw?.user?.uuid || null,
      name: username,
      avatar: avatarTransformer(raw?.user?.image),
      url: raw?.user?.url || null,
      spotifyExpiryEstimate: raw?.user?.spotifyExpiryEstimate || null,
    } as User,
    isLoggedIn: !!username,
  };
}
