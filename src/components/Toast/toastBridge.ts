import type { Alert } from 'components/AlertZone/types';

// Everything an Alert needs except the `id`, which the provider generates.
export type ToastInput = Omit<Partial<Alert>, 'id'> &
  Pick<Alert, 'type'> & {
    /** Called when the user closes the toast with its X button, not on timeouts or `dismissToast` calls. */
    onDismiss?: () => void;
  };

type ToastHandler = (toast: ToastInput) => string;

// Lets code outside React fire toasts by forwarding to the mounted ToastProvider
let handler: ToastHandler | null = null;

/** Called by ToastProvider on mount. Returns an unsubscribe to clear the handler. */
export function registerToastHandler(fn: ToastHandler) {
  handler = fn;
  return () => {
    if (handler === fn) handler = null;
  };
}

/** Fires a toast from anywhere. No-op (returns undefined) if no ToastProvider is mounted. */
export function showToast(toast: ToastInput): string | undefined {
  return handler?.(toast);
}
