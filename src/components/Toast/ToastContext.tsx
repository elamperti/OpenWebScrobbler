import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import shortid from 'shortid';

import { TOAST_FADE_OUT_MS } from './constants';
import { registerToastHandler } from './toastBridge';

import { DEFAULT_ALERT_DURATION, PERSISTENT_ALERT_DURATION } from 'Constants';

import type { PropsWithChildren } from 'react';
import type { Alert } from 'components/AlertZone/types';
import type { ToastInput } from './toastBridge';

// An Alert plus the transient `leaving` flag that drives the fade-out animation.
export type ManagedToast = Alert & Pick<ToastInput, 'onDismiss'> & { leaving: boolean };

type ToastContextValue = {
  toasts: ManagedToast[];
  /** Queues a toast and returns its generated id. Persistent toasts (duration -1) stay until dismissed. */
  addToast: (toast: ToastInput) => string;
  dismissToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/*
  Standalone store for non-persistent alerts shown as toasts. State lives in
  this provider so the toast feature can grow independently of the AlertZone
  alert store (AlertContext).

  Dismissal is two-phase: `dismissToast` flips the `leaving` flag (so the toast
  fades out) and only removes it from state after TOAST_FADE_OUT_MS.
*/
export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ManagedToast[]>([]);
  // Pending timers (auto-dismiss + removal) keyed by toast id, so we can clean up.
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  // Ids already fading out, to ignore repeat dismiss calls (e.g. click + timeout).
  const leaving = useRef<Set<string>>(new Set());

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    leaving.current.delete(id);
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      if (leaving.current.has(id)) return;
      leaving.current.add(id);

      setToasts((current) => current.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)));

      // Cancel the pending auto-dismiss (if any) and schedule the actual removal
      // once the fade-out has played.
      const pending = timers.current.get(id);
      if (pending) clearTimeout(pending);
      timers.current.set(
        id,
        setTimeout(() => removeToast(id), TOAST_FADE_OUT_MS)
      );
    },
    [removeToast]
  );

  const addToast = useCallback(
    (toast: ToastInput) => {
      const id = shortid.generate();
      const duration = toast.duration ?? DEFAULT_ALERT_DURATION;
      const newToast = { ...toast, id, duration, leaving: false } as ManagedToast;

      setToasts((current) => {
        // Replace any existing toast in the same category to avoid duplicates.
        const deduped = toast.category ? current.filter((t) => t.category !== toast.category) : current;
        return [...deduped, newToast];
      });

      if (duration !== PERSISTENT_ALERT_DURATION) {
        timers.current.set(
          id,
          setTimeout(() => dismissToast(id), duration * 1000)
        );
      }

      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  // Expose addToast to non-React callers (dev tools, etc.) while mounted.
  useEffect(() => registerToastHandler(addToast), [addToast]);

  const value = useMemo(() => ({ toasts, addToast, dismissToast }), [toasts, addToast, dismissToast]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
