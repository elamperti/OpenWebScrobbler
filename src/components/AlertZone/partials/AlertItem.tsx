import { useState } from 'react';
import { Trans } from 'react-i18next';
import { useDispatch } from 'react-redux';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { dismissAlert } from 'store/actions/alertActions';

import type { Alert } from '../types';

export default function AlertItem({ id: alertId, type, errorNumber, title, message, rawMessage, icon }: Alert) {
  const [isOpen, setOpenState] = useState(true);
  const dispatch = useDispatch();

  const onClose = () => {
    setOpenState(false);
    setTimeout(() => dispatch(dismissAlert({ id: alertId })), 1000);
  };

  if (!isOpen) return null;

  const alertStatus = type === 'danger' ? 'error' : type;

  return (
    <div className={`alert alert-${alertStatus} shadow-lg mb-4 flex`}>
      <div className="flex flex-row items-start justify-center w-full gap-4">
        {icon && <FontAwesomeIcon className="mt-1.5" size={title ? '2x' : undefined} icon={icon} />}
        <div className="flex-1 text-left">
          {title && (
            <h4 className="font-bold">
              <Trans i18nKey={title} />
            </h4>
          )}
          <span className="opacity-75">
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
