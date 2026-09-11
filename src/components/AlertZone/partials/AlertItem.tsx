import { useState } from 'react';
import { Trans } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAlerts } from '../AlertContext';

import type { Alert } from '../types';

// Full class names so Tailwind's source scan emits the daisyUI variants.
// The theme's -content tints are too close to their fills, so the colored
// variants get a near-white text tinted with their own hue.
const ALERT_CLASSES: Record<Alert['type'], string> = {
  success: 'alert-success text-[color-mix(in_oklab,var(--color-success)_12%,white)]',
  danger: 'alert-error text-[color-mix(in_oklab,var(--color-error)_12%,white)]',
  warning: 'alert-warning text-[color-mix(in_oklab,var(--color-warning)_12%,white)]',
  info: 'alert-info',
};

export default function AlertItem({ id: alertId, type, errorNumber, title, message, rawMessage, icon }: Alert) {
  const [isOpen, setOpenState] = useState(true);
  const { dismissAlert } = useAlerts();

  const onClose = () => {
    setOpenState(false);
    setTimeout(() => dismissAlert({ id: alertId }), 1000);
  };

  if (!isOpen) return null;

  return (
    <div className={`alert ${ALERT_CLASSES[type]} shadow-lg mb-4 flex`}>
      <div className="flex flex-row items-start justify-center w-full gap-4">
        {icon && <FontAwesomeIcon className="mt-1.5" size={title ? '2x' : undefined} icon={icon} />}
        <div className="flex-1 text-left">
          {title && (
            <h4 className="font-bold">
              <Trans i18nKey={title} />
            </h4>
          )}
          <span className="opacity-90">
            {errorNumber && `(${errorNumber}) `}
            {rawMessage || <Trans i18nKey={message} />}
          </span>
        </div>
        <button className="btn btn-xs btn-ghost text-sm px-1.5 -mr-1" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
    </div>
  );
}
