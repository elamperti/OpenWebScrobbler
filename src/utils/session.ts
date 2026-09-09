import { createAlert } from 'components/AlertZone/alertBridge';
import { logout } from 'utils/clients/api/methods/logout';
import history from 'utils/history';
import { queryClient } from 'utils/queryClient';
import { resetScrobbleHistory } from 'utils/scrobbles/scrobbleHistoryBridge';

import type { AlertInput } from 'components/AlertZone/alertBridge';

/**
 * Logs the user out, clears their scrobble history and notifies them.
 * Callable from outside React (e.g. the axios interceptor on session expiry);
 * `alertOverride` replaces the default logout notice.
 */
export function performLogOut(alertOverride?: AlertInput): void {
  logout();
  // Without this the cached profile keeps the UI logged in for the whole staleTime.
  queryClient.removeQueries({ queryKey: ['user'] });
  resetScrobbleHistory();
  history.push('/');
  createAlert(
    alertOverride && 'message' in alertOverride
      ? alertOverride
      : {
          type: 'info',
          title: 'logoutInfo.title',
          message: 'logoutInfo.message',
        }
  );
}
