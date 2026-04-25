import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

import './Toast.css';

import type { Alert } from 'components/AlertZone/types';

const TYPES: Record<Alert['type'], { dot: string; accent: string; halo: string }> = {
  success: { dot: 'bg-(--success)', accent: 'text-(--success-hi)', halo: 'bg-(--success-dim)' },
  danger: { dot: 'bg-(--danger)', accent: 'text-(--danger-hi)', halo: 'bg-(--danger-dim)' },
  warning: { dot: 'bg-(--warning)', accent: 'text-(--warning-hi)', halo: 'bg-(--warning-dim)' },
  info: { dot: 'bg-(--info)', accent: 'text-(--info-hi)', halo: 'bg-(--info-dim)' },
};

type ToastProps = {
  alert: Alert;
  isLeaving?: boolean;
  onDismiss?: (id: string) => void;
};

export default function Toast({ alert, isLeaving, onDismiss }: ToastProps) {
  const t = TYPES[alert.type];
  const hasTitle = Boolean(alert.title);
  const body = alert.rawMessage || (alert.message ? <Trans i18nKey={alert.message} /> : null);

  const errorBadge = alert.errorNumber != null && (
    <span className={`shrink-0 font-mono text-[10px] leading-none ${t.accent}`}>#{alert.errorNumber}</span>
  );

  return (
    <div
      role="alert"
      className={`ows-toast${isLeaving ? ' ows-toast--leaving' : ''} pointer-events-auto flex w-80 items-start gap-3 rounded-lg border border-(--border-hairline) bg-surface-2 px-3.5 py-3 shadow-lg shadow-black/40`}
    >
      {/* Dot indicator with soft halo */}
      <span className="relative mt-1.5 flex h-1.5 w-1.5 shrink-0">
        <span className={`absolute -inset-1 rounded-full ${t.halo}`} />
        <span className={`relative h-1.5 w-1.5 rounded-full ${t.dot}`} />
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1">
        {hasTitle ? (
          <>
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-medium leading-snug text-base-content">
                <Trans i18nKey={alert.title} />
              </p>
              {errorBadge}
            </div>
            {body && <div className="mt-1 text-xs leading-snug text-(--muted)">{body}</div>}
          </>
        ) : (
          <div className="flex items-center gap-2">
            <div className="text-sm leading-snug text-base-content">{body}</div>
            {errorBadge}
          </div>
        )}
      </div>

      {/* Dismiss */}
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => onDismiss(alert.id)}
          className="-mr-1 -mt-0.5 shrink-0 rounded p-1 text-white/30 transition-colors hover:bg-white/[0.06] hover:text-white/70"
        >
          <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
