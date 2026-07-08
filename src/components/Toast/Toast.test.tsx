import { fireEvent, render, screen } from '@testing-library/react';

import { MAX_VISIBLE_TOASTS } from './constants';
import { ToastProvider, ToastViewport, useToast } from './index';

function Emitter() {
  const { addToast } = useToast();
  return (
    <button onClick={() => addToast({ type: 'success', rawMessage: `Toast ${Date.now()}-${Math.random()}` })}>
      emit
    </button>
  );
}

describe('Toast subsystem', () => {
  it('renders a toast after addToast is called', () => {
    render(
      <ToastProvider>
        <Emitter />
        <ToastViewport />
      </ToastProvider>
    );

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('emit'));
    expect(screen.getAllByRole('alert')).toHaveLength(1);
  });

  it('caps the visible toasts and shows a "+N more" indicator', () => {
    render(
      <ToastProvider>
        <Emitter />
        <ToastViewport />
      </ToastProvider>
    );

    const overflow = 2;
    const emit = screen.getByText('emit');
    for (let i = 0; i < MAX_VISIBLE_TOASTS + overflow; i++) {
      fireEvent.click(emit);
    }

    expect(screen.getAllByRole('alert')).toHaveLength(MAX_VISIBLE_TOASTS);
    expect(screen.getByText(`+${overflow} more`)).toBeInTheDocument();
  });
});
