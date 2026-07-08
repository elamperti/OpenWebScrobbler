import { createAlert } from 'components/AlertZone/alertBridge';
import { logout } from 'utils/clients/api/methods/logout';
import history from 'utils/history';

import { USER_LOGGED_OUT } from 'Constants';

export function logOut(dispatch) {
  return (alertObject) => {
    return logout()
      .then(() => {
        dispatch({
          type: USER_LOGGED_OUT,
        });
        history.push('/');
        createAlert(
          alertObject && 'message' in alertObject
            ? alertObject
            : {
                type: 'info',
                title: 'logoutInfo.title',
                message: 'logoutInfo.message',
              }
        );
      })
      .catch(() =>
        createAlert({
          type: 'warning',
          title: 'logoutInfo.title',
          rawMessage: 'There was an error communicating with the server but you have been successfully logged out.',
        })
      );
  };
}
