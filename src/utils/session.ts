import { createAlert } from 'components/AlertZone/alertBridge';
import { logout } from 'utils/clients/api/methods/logout';
import history from 'utils/history';
import { resetScrobbleHistory } from 'utils/scrobbles/scrobbleHistoryBridge';

import type { AlertInput } from 'components/AlertZone/alertBridge';

/**
 * Logs the user out, clears their scrobble history and notifies them.
 * Callable from outside React (e.g. the axios interceptor on session expiry);
 * `alertOverride` replaces the default logout notice.
 */
export function performLogOut(alertOverride?: AlertInput): Promise<void> {
  return logout()
    .then(() => {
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
    })
    .catch(() => {
      createAlert({
        type: 'warning',
        title: 'logoutInfo.title',
        rawMessage: 'There was an error communicating with the server but you have been successfully logged out.',
      });
    });
}
