import { render } from '@testing-library/react';

import { icons } from 'utils/icons';

import Icon from './Icon';

describe('Icon', () => {
  it('renders an svg for a mapped icon name', () => {
    const { container } = render(<Icon icon="album" />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('falls back to a defined icon when the pro variant is absent', () => {
    // Without the licensed packages, pro imports are undefined and `?? free`
    // keeps every mapped entry pointing at a real icon definition.
    Object.values(icons).forEach((icon) => expect(icon).toBeDefined());
  });

  it('passes extra props through to FontAwesomeIcon', () => {
    const { container } = render(<Icon icon="user" className="custom-class" />);
    expect(container.querySelector('svg')).toHaveClass('custom-class');
  });
});
