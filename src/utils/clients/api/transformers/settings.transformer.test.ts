import { settingsTransformer } from './settings.transformer';

describe('settingsTransformer', () => {
  it('applies defaults when values are missing', () => {
    expect(settingsTransformer(undefined)).toEqual({
      lang: 'auto',
      use12Hours: false,
      catchPaste: true,
      showTrackNumbers: false,
      hasActiveSubscription: false,
      keepOriginalTimestamp: true,
      patreonId: '',
    });
  });

  it('transforms provided settings correctly', () => {
    const raw = {
      lang: 'pt-BR',
      use12Hours: true,
      catchPaste: false,
      showTrackNumbers: true,
      hasActiveSubscription: true,
      keepOriginalTimestamp: false,
      patreonId: '12345',
      dataProvider: 'discogs',
      beta: false,
    };

    expect(settingsTransformer(raw)).toEqual({
      lang: 'pt-BR',
      use12Hours: true,
      catchPaste: false,
      showTrackNumbers: true,
      hasActiveSubscription: true,
      keepOriginalTimestamp: false,
      patreonId: '12345',
    });
  });

  it('reads an unlinked Patreon account as an empty id', () => {
    expect(settingsTransformer({ patreonId: null }).patreonId).toBe('');
  });
});
