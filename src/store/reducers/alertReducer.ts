import shortid from 'shortid';

import { ALERT_CLEAR_ALL, ALERT_CREATE, ALERT_DISMISS, DEFAULT_ALERT_DURATION, PERSISTENT_ALERT_DURATION } from 'Constants';

import type { Alert } from 'components/AlertZone/types';

const initialState: Alert[] = [];

/*
  Alert properties for humans:
  An alert is assigned an UUID automatically (`id`).
  The `type` specifies a bootstrap style (in the future will be severity).
  The `category` may group several alerts (by repetition).
  The `title` and `message` are self explanatory.
  `icon` may be deprecated in favor of defaults for each `type`.
  The `duration` (in seconds) sets how long the alert lives; a value of -1 marks
  it persistent, so it won't auto-dismiss nor be cleared after a route change.
  ToDo: HMM IF ONLY WE HAD A WAY TO SPECIFY TYPES IN JAVASCRIPT -_-
*/

const alertReducer = (state = initialState, action) => {
  switch (action.type) {
    case ALERT_CLEAR_ALL:
      return state.filter((alert) => {
        return alert.duration === PERSISTENT_ALERT_DURATION;
      });

    case ALERT_CREATE:
      return [
        {
          id: shortid.generate(),
          category: action.payload.category || '',
          type: action.payload.type || 'secondary', // ToDo: map payload.type to available types
          title: action.payload.title || '',
          errorNumber: action.payload.errorNumber || null,
          message: action.payload.message,
          rawMessage: action.payload.rawMessage,
          icon: action.payload.icon || null,
          duration: action.payload.duration ?? DEFAULT_ALERT_DURATION,
        } as Alert,
        ...state.filter((alert) => {
          if (action.payload.category && alert.category) {
            return alert.category !== action.payload.category;
          }
          return true;
        }),
      ];

    case ALERT_DISMISS:
      return state.filter((alert) => {
        for (const key in action.payload) {
          if (alert[key] !== action.payload[key]) {
            return true;
          }
        }
        return false;
      });

    default:
      return state;
  }
};

export default alertReducer;
