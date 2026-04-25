import { showToast } from 'components/Toast';

import { PERSISTENT_ALERT_DURATION } from 'Constants';

import type { TweaksConfig } from './types';

if (process.env.NODE_ENV === 'development') {
  import('./quirks/hideReactQueryButton.css');
}

const config: TweaksConfig = {
  pane: {
    initialPosition: {
      top: '48px',
      right: '24px',
    },
    expanded: false,
  },
  params: {
    Storybook: {
      tweaks: [
        {
          name: 'Open Storybook ↗',
          type: 'button',
          value: () => window.open(`http://${window.location.hostname}:6006`, '_blank', 'noopener'),
        },
      ],
    },
    Toasts: {
      tweaks: [
        {
          name: 'Success',
          type: 'button',
          value: () => showToast({ type: 'success', rawMessage: 'Good news everyone!' }),
        },
        {
          name: 'Info',
          type: 'button',
          value: () => showToast({ type: 'info', title: 'Heads up', rawMessage: 'This is an informational toast.' }),
        },
        {
          name: 'Warning',
          type: 'button',
          value: () => showToast({ type: 'warning', rawMessage: 'Something looks a little off.' }),
        },
        {
          name: 'Error',
          type: 'button',
          value: () =>
            showToast({
              type: 'danger',
              title: 'Something went wrong',
              rawMessage: "Couldn't reach our Last.fm overlords.",
              errorNumber: 503,
            }),
        },
        {
          name: 'Persistent',
          type: 'button',
          value: () =>
            showToast({ type: 'info', rawMessage: 'I stay until dismissed.', duration: PERSISTENT_ALERT_DURATION }),
        },
        {
          name: 'Long message',
          type: 'button',
          value: () =>
            showToast({
              type: 'warning',
              title: 'Heads up',
              rawMessage:
                'This is a longer toast message to check how multi-line wrapping and spacing behave inside the toast container.',
            }),
        },
      ],
    },
    Sentry: {
      tweaks: [
        { name: 'Enabled', value: true, options: { reload: true } },
        { name: 'Debug', value: false, options: { reload: true } },
      ],
    },
    Turnstile: {
      tweaks: [{ name: 'Visible', value: true, options: { reload: true } }],
    },
    Analytics: { tweaks: [{ name: 'Debug', value: false }] },
    i18n: { tweaks: [{ name: 'Debug', value: false, options: { reload: true } }] },
    'React Query': {
      tweaks: [
        {
          name: 'Toggle panel',
          type: 'button',
          value: () => {
            document.getElementsByClassName('tsqd-parent-container')[0].querySelector('button').click();
          },
        },
      ],
    },
    'React DevTools': {
      tweaks: [
        {
          name: 'Highlight updates',
          value: false,
          onMount: (tweakItem, self) => {
            if (typeof window?.__REACT_DEVTOOLS_GLOBAL_HOOK__?.on === 'function') {
              window.__REACT_DEVTOOLS_GLOBAL_HOOK__.on('react-devtools', (agent) => {
                // Enable the item once the devtools are connected
                tweakItem.disabled = false;

                if (self.value) {
                  setTimeout(() => {
                    agent.setTraceUpdatesEnabled(true);
                  }, 100); // ToDo: improve this
                }

                tweakItem.on('change', ({ value }) => {
                  agent.setTraceUpdatesEnabled(value);
                });
              });
            }
          },
          options: {
            disabled: true,
          },
        },
        {
          name: 'Renders',
          type: 'monitor',
          value: 0,
          onMount: (tweakItem, self) => {
            if (typeof window?.__REACT_DEVTOOLS_GLOBAL_HOOK__?.on === 'function') {
              window.__REACT_DEVTOOLS_GLOBAL_HOOK__.on('traceUpdates', (updatedNodes: Set<any>) => {
                self.value = updatedNodes.size;
                tweakItem.refresh();
                self.value = 0;
                tweakItem.refresh();
              });
            }
          },
        },
      ],
    },
  },
};

export default config;
