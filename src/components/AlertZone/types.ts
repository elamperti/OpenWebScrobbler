import type { ReactNode } from 'react';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

export type Alert = {
  id: string;
  type: 'danger' | 'success' | 'info' | 'warning';
  title: string;
  category?: string; // Used to avoid duplicates
  duration?: number; // Lifetime in seconds; -1 means persistent (see Constants)
  errorNumber?: number;
  message?: string;
  rawMessage?: ReactNode;
  icon?: IconProp;
};
