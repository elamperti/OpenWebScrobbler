import { openscrobblerAPI } from '../apiClient';

import type { Settings } from 'utils/types/settings';

const booleanSettings = ['catchPaste', 'keepOriginalTimestamp', 'showTrackNumbers', 'use12Hours'] as const;

/*
  The API validates this body strictly: an unknown key is a 400, and
  `hasActiveSubscription` and `patreonId` are read-only, so the payload is built
  from an allowlist rather than from whatever the caller happened to pass.
 */
function toPatch(newSettings: Partial<Settings>): Partial<Settings> {
  const patch: Partial<Settings> = {};

  for (const key of booleanSettings) {
    if (newSettings[key] !== undefined) {
      patch[key] = !!newSettings[key];
    }
  }

  if (newSettings.lang !== undefined) {
    patch.lang = newSettings.lang;
  }

  return patch;
}

/** Saves the writable settings and resolves with what was actually sent. */
export function settingsUpdate(newSettings: Partial<Settings>) {
  const patch = toPatch(newSettings);

  // The response is only `{ success: true }`; the caller merges `patch` into its cache.
  return openscrobblerAPI.patch('/settings', patch, { silenceAlerts: true }).then(() => patch);
}
