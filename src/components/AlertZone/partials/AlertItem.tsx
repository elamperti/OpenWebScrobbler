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
    <div className={`alert alert-${alertStatus} shadow-lg mb-4`}>
      <div className="flex flex-row items-center w-full">
        {icon && (
          <div className="me-4">
            <FontAwesomeIcon size={title ? '3x' : undefined} icon={icon} />
          </div>
        )}
        <div className="flex-1 text-left">
          {title && (
            <span>
              <strong>
                <Trans i18nKey={title} />
              </strong>
              <br />
            </span>
          )}
          {errorNumber && `(${errorNumber}) `}
          {rawMessage || <Trans i18nKey={message} />}
        </div>
        <button className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
    </div>
  );
}
