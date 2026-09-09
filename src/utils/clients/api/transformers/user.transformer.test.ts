import { userTransformer } from './user.transformer';

describe('userTransformer', () => {
  it('transforms a full response correctly', () => {
    const raw = {
      success: true,
      user: {
        uuid: '8c4a1b02-0d5f-4d3a-9a1e-2f0f6b5c7d10',
        name: 'Sufjan',
        url: 'https://example.com/sufjan',
        playcount: '4321',
        registered: '2001-09-09T01:46:40.000Z',
        image: ['sm.jpg', 'md.jpg', 'lg.jpg', 'xl.jpg'],
        hasActiveSubscription: false,
      },
    };

    expect(userTransformer(raw)).toEqual({
      user: {
        id: '8c4a1b02-0d5f-4d3a-9a1e-2f0f6b5c7d10',
        name: 'Sufjan',
        avatar: { sm: 'sm.jpg', md: 'md.jpg', lg: 'lg.jpg' },
        url: 'https://example.com/sufjan',
      },
      isLoggedIn: true,
    });
  });

  it('derives the logged in state from the username', () => {
    expect(userTransformer({ user: { name: 'Kurt Cobain' } }).isLoggedIn).toBe(true);
    expect(userTransformer(null).isLoggedIn).toBe(false);
  });

  it('returns an empty user when there is no response', () => {
    expect(userTransformer(null)).toEqual({
      user: { id: null, name: '', avatar: null, url: null },
      isLoggedIn: false,
    });
  });
});
