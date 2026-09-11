import { fireEvent, render, screen } from '@testing-library/react';

import Avatar from './Avatar';

const taylorSwiftUrl = 'https://lastfm.freetls.fastly.net/i/u/174s/59959674a600a8e778205a6053a406eb.jpg';
const phoebeBridgersUrl = 'https://lastfm.freetls.fastly.net/i/u/174s/phoebe-bridgers.jpg';

describe('Avatar', () => {
  it('shows a skeleton while the image loads', () => {
    const { container } = render(<Avatar alt="Taylor Swift" url={taylorSwiftUrl} />);

    expect(container.querySelector('.skeleton')).toBeInTheDocument();
    expect(screen.getByAltText('Taylor Swift')).toHaveClass('opacity-0');
  });

  it('reveals the image and removes the skeleton once loaded', () => {
    const { container } = render(<Avatar alt="Taylor Swift" url={taylorSwiftUrl} />);

    fireEvent.load(screen.getByAltText('Taylor Swift'));

    expect(container.querySelector('.skeleton')).not.toBeInTheDocument();
    expect(screen.getByAltText('Taylor Swift')).toHaveClass('opacity-100');
  });

  it('falls back to the placeholder icon when the image fails', () => {
    const { container } = render(<Avatar alt="Taylor Swift" url={taylorSwiftUrl} />);

    fireEvent.error(screen.getByAltText('Taylor Swift'));

    expect(screen.queryByAltText('Taylor Swift')).not.toBeInTheDocument();
    expect(container.querySelector('.skeleton')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('shows the skeleton again when the url changes', () => {
    const { container, rerender } = render(<Avatar alt="Taylor Swift" url={taylorSwiftUrl} />);
    fireEvent.load(screen.getByAltText('Taylor Swift'));

    rerender(<Avatar alt="Phoebe Bridgers" url={phoebeBridgersUrl} />);

    expect(container.querySelector('.skeleton')).toBeInTheDocument();
  });

  it('renders the placeholder icon without a skeleton when there is no url', () => {
    const { container } = render(<Avatar alt="Taylor Swift" url={null} />);

    expect(container.querySelector('.skeleton')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
