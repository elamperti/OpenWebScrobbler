import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { useAlerts } from './AlertContext';
import AlertItem from './partials/AlertItem';

import { MAX_SIMULTANEOUS_ALERTS } from 'Constants';

export default function AlertZone() {
  const location = useLocation();
  const { alerts, clearAlerts } = useAlerts();

  useEffect(() => {
    if (alerts && alerts.length > 0 && !location.state?.keepAlerts) {
      clearAlerts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, clearAlerts]);

  if (alerts.length === 0) return null;

  return (
    <div className="container mx-auto px-4">
      <div className="AlertZone mt-3">
        {alerts.slice(0, MAX_SIMULTANEOUS_ALERTS).map((data) => (
          <AlertItem key={data.id} {...data} />
        ))}
        {alerts.length > MAX_SIMULTANEOUS_ALERTS && (
          <div className="text-end text-small text-muted mb-2">
            {MAX_SIMULTANEOUS_ALERTS} / {alerts.length}
          </div>
        )}
      </div>
    </div>
  );
}
