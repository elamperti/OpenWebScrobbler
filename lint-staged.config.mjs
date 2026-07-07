// prettier-ignore

export default {
  'src/**/*.{js,jsx,ts,tsx}': [
    'eslint --fix',
    () => 'yarn typecheck',
    () => 'yarn prettier',
    () => 'yarn test:unit --silent',
  ],
  'test/**/*': () => [
    'yarn lint',
    'yarn test:e2e',
  ],
};
