import { Suspense } from 'react';
import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react';
import { MemoryRouter } from 'react-router-dom';
import { themes } from 'storybook/theming';

import type { Preview } from '@storybook/react-vite';

import '../src/index.css';
import './preview.css';
// Side-effect: registers the real i18next instance used by <Trans> throughout the app.
import '../src/utils/i18n';

// Stub instance so hooks calling useGrowthBook() work in stories; no network sync.
const growthbook = new GrowthBook();

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    options: {
      // Land on the Design System overview when Storybook opens.
      storySort: {
        order: ['Design System', 'Components', 'Home', '*'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      theme: themes.dark,
    },
  },
  decorators: [
    (Story) => (
      // useSuspense is enabled in the app's i18n config, so translations suspend until loaded.
      <Suspense fallback={null}>
        <GrowthBookProvider growthbook={growthbook}>
          <MemoryRouter>
            <Story />
          </MemoryRouter>
        </GrowthBookProvider>
      </Suspense>
    ),
  ],
};

export default preview;
