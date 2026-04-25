// These subpaths are only reachable via each package's `exports` map, which our
// `moduleResolution: "node"` setting ignores. Vite resolves them fine at runtime;
// these shims point tsc at the concrete `dist/*` type entry points.
declare module '@storybook/addon-docs/blocks' {
  export * from '@storybook/addon-docs/dist/blocks';
}

declare module 'storybook/theming' {
  export * from 'storybook/dist/theming/index';
}
