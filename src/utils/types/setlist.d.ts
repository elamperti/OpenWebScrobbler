import type { Track } from './track';

type SetlistVenue = {
  name: string;
  city: string;
  state?: string;
  country: string;
};

export type Setlist = {
  id: string;
  date: Date;
  artist: string;
  tour: string;
  venue: SetlistVenue;
  trackCount: number;
  tracks?: Track[];
  url: string;
};
