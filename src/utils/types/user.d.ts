import type { Avatar } from './avatar';

export type User = {
  id: string;
  name: string;
  avatar: Avatar;
  url?: string;
  spotifyExpiryEstimate?: string | null; // ISO date; null without a Spotify connection on Last.fm
};

export type RecentUser = {
  name: string;
  avatar: string | null;
};
