import type { Alert } from './types';

// Everything an Alert needs except the `id`, which the provider generates.
export type AlertInput = Omit<Partial<Alert>, 'id'>;

type AlertHandlers = {
  createAlert: (alert: AlertInput) => string;
  dismissAlert: (match: Partial<Alert>) => void;
};

// Lets code outside React (e.g. the axios interceptor) manage alerts by
// forwarding to the mounted AlertProvider
let handlers: AlertHandlers | null = null;

/** Called by AlertProvider on mount. Returns an unsubscribe to clear the handlers. */
export function registerAlertHandlers(fns: AlertHandlers) {
  handlers = fns;
  return () => {
    if (handlers === fns) handlers = null;
  };
}

/** Creates an alert from anywhere. No-op (returns undefined) if no AlertProvider is mounted. */
export function createAlert(alert: AlertInput): string | undefined {
  return handlers?.createAlert(alert);
}

/** Dismisses the alerts matching `match`. No-op if no AlertProvider is mounted. */
export function dismissAlert(match: Partial<Alert>): void {
  handlers?.dismissAlert(match);
}
