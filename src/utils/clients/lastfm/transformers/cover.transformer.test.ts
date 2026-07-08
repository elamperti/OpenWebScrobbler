import { coverTransformer } from './cover.transformer';

describe('coverTransformer', () => {
  const image = (size: string, url: string) => ({ size, '#text': url });

  it('picks the medium and large sizes from a full image array', () => {
    const cover = coverTransformer([
      image('small', 'sm.png'),
      image('medium', 'md.png'),
      image('large', 'lg.png'),
      image('extralarge', 'xl.png'),
    ]);

    expect(cover).toEqual({ sm: 'lg.png', lg: 'xl.png' });
  });

  it('falls back to the smallest image for sparse arrays', () => {
    expect(coverTransformer([image('small', 'only.png')])).toEqual({ sm: 'only.png' });
  });

  it('returns null when there are no images', () => {
    expect(coverTransformer([])).toBeNull();
    expect(coverTransformer(undefined)).toBeNull();
  });
});
