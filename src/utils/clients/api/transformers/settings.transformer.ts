import type { Settings } from 'utils/types/settings';

export function settingsTransformer(settings: any = {}): Settings {
  return {
    lang: settings?.lang ?? 'auto',
    use12Hours: !!(settings?.use12Hours ?? false),
    catchPaste: !!(settings?.catchPaste ?? true),
    showTrackNumbers: !!(settings?.showTrackNumbers ?? false),
    hasActiveSubscription: !!(settings?.hasActiveSubscription ?? false),
    keepOriginalTimestamp: !!(settings?.keepOriginalTimestamp ?? true),
    patreonId: settings?.patreonId ?? '',
  };
}
