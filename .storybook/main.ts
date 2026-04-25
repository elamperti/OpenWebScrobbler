import type { StorybookConfig } from '@storybook/react-vite';

const envPrefix = 'REACT_APP_';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  addons: [
    '@storybook/addon-docs', // Automatic documentation
    '@storybook/addon-themes', // Theme support for Tailwind
  ],
  staticDirs: [
    // Override default favicon
    { from: '../assets/storybook.png', to: '/favicon.ico' },
    // Serve public/ at the root so i18next-http-backend can fetch /locales/{{lng}}.json
    '../public',
  ],
  async viteFinal(baseConfig) {
    const { mergeConfig, loadEnv } = await import('vite');
    const tsconfigPaths = (await import('vite-tsconfig-paths')).default;
    const tailwindcss = (await import('@tailwindcss/vite')).default;
    const svgr = (await import('vite-plugin-svgr')).default;

    // Mirrors the app's REACT_APP_* env injection (see vite.config.mjs) so modules
    // pulled in by the real i18n instance (i18n → tweaks → Constants) don't hit
    // an undefined `process.env` at runtime.
    const env = loadEnv('development', process.cwd(), '');
    const reactAppDefines = Object.keys(env).reduce<Record<string, string>>((acc, key) => {
      if (key.startsWith(envPrefix)) acc[`process.env.${key}`] = JSON.stringify(env[key]);
      return acc;
    }, {});

    return mergeConfig(baseConfig, {
      plugins: [tsconfigPaths(), tailwindcss(), svgr()],
      define: {
        ...reactAppDefines,
        'process.env.NODE_ENV': JSON.stringify('development'),
        // Keep the app's floating Tweaks pane out of Storybook itself.
        'process.env.NO_DEVTOOLS': JSON.stringify('1'),
        'process.env.REACT_APP_VERSION': JSON.stringify('storybook'),
      },
    });
  },
};

export default config;
