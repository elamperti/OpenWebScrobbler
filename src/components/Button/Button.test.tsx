import { render, screen } from '@testing-library/react';

import Button from './Button';

describe('Button', () => {
  it('renders a btn with the mapped daisyUI classes', () => {
    render(
      <Button color="primary" size="sm" variant="outline" active fullWidth>
        Scrobble
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Scrobble' });
    expect(button).toHaveClass('btn', 'btn-primary', 'btn-sm', 'btn-outline', 'btn-active', 'btn-block');
  });

  it('appends custom classes and passes native props through', () => {
    render(
      <Button className="w-20" disabled data-cy="scrobble-button">
        Scrobble
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Scrobble' });
    expect(button).toHaveClass('btn', 'w-20');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-cy', 'scrobble-button');
  });
});
