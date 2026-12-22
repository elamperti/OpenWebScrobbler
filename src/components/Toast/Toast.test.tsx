import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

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

function CallbackEmitter({ onDismiss }: { onDismiss: () => void }) {
  const { addToast, dismissToast } = useToast();
  const [toastId, setToastId] = useState('');
  return (
    <>
      <button onClick={() => setToastId(addToast({ type: 'info', rawMessage: 'Closing time', onDismiss }))}>
        emit
      </button>
      <button onClick={() => dismissToast(toastId)}>dismiss from code</button>
    </>
  );
}

function renderCallbackEmitter() {
  const onDismiss = vi.fn();
  render(
    <ToastProvider>
      <CallbackEmitter onDismiss={onDismiss} />
      <ToastViewport />
    </ToastProvider>
  );
  fireEvent.click(screen.getByText('emit'));
  return onDismiss;
}

describe('Toast subsystem', () => {
  it('calls onDismiss once when the user closes the toast', () => {
    const onDismiss = renderCallbackEmitter();
    const closeButton = screen.getByLabelText('Dismiss notification');

    fireEvent.click(closeButton);
    fireEvent.click(closeButton); // still on screen while fading out

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('does not call onDismiss when the toast is dismissed from code', () => {
    const onDismiss = renderCallbackEmitter();

    fireEvent.click(screen.getByText('dismiss from code'));
    fireEvent.click(screen.getByLabelText('Dismiss notification'));

    expect(onDismiss).not.toHaveBeenCalled();
  });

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
