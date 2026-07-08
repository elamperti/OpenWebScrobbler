import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import shortid from 'shortid';

import { registerAlertHandlers } from './alertBridge';

import { DEFAULT_ALERT_DURATION, PERSISTENT_ALERT_DURATION } from 'Constants';

import type { PropsWithChildren } from 'react';
import type { AlertInput } from './alertBridge';
import type { Alert } from './types';

type AlertContextValue = {
  alerts: Alert[];
  /** Queues an alert and returns its generated id. Replaces existing alerts sharing its category. */
  createAlert: (alert: AlertInput) => string;
  /** Removes the alerts whose properties all match `match` (e.g. `{ id }` or `{ category }`). */
  dismissAlert: (match: Partial<Alert>) => void;
  /** Removes every non-persistent alert (used on route changes). */
  clearAlerts: () => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

/*
  Redux-free store for the alerts rendered by AlertZone, following the
  ToastContext pattern. Alerts never auto-dismiss: AlertItem closes them
  explicitly and AlertZone clears non-persistent ones on route change.
*/
export function AlertProvider({ children }: PropsWithChildren) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const createAlert = useCallback((input: AlertInput) => {
    const id = shortid.generate();
    const newAlert = {
      id,
      category: input.category || '',
      type: input.type || 'secondary', // ToDo: map input.type to available types
      title: input.title || '',
      errorNumber: input.errorNumber || null,
      message: input.message,
      rawMessage: input.rawMessage,
      icon: input.icon || null,
      duration: input.duration ?? DEFAULT_ALERT_DURATION,
    } as Alert;

    setAlerts((current) => [
      newAlert,
      // Replace any existing alert in the same category to avoid duplicates.
      ...current.filter((alert) => {
        if (input.category && alert.category) {
          return alert.category !== input.category;
        }
        return true;
      }),
    ]);

    return id;
  }, []);

  const dismissAlert = useCallback((match: Partial<Alert>) => {
    setAlerts((current) =>
      current.filter((alert) => {
        for (const key in match) {
          if (alert[key as keyof Alert] !== match[key as keyof Alert]) {
            return true;
          }
        }
        return false;
      })
    );
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts((current) => current.filter((alert) => alert.duration === PERSISTENT_ALERT_DURATION));
  }, []);

  // Expose alert management to non-React callers (axios interceptor) while mounted.
  useEffect(() => registerAlertHandlers({ createAlert, dismissAlert }), [createAlert, dismissAlert]);

  const value = useMemo(
    () => ({ alerts, createAlert, dismissAlert, clearAlerts }),
    [alerts, createAlert, dismissAlert, clearAlerts]
  );

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
}

export function useAlerts() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertProvider');
  }
  return context;
}
