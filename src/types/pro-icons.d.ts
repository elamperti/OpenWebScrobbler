// Fallback typings for the licensed @elamperti/pro-*-svg-icons packages.
// These shorthand ambient declarations only take effect when the real packages
// are NOT installed, letting unlicensed devs typecheck: every faXxx import
// resolves to `any` (and to `undefined` at runtime via the stub in
// vite.config.mjs, so callers fall back to the free icon). When the packages
// are installed, their own bundled types take precedence.
declare module '@elamperti/pro-duotone-svg-icons';
declare module '@elamperti/pro-light-svg-icons';
declare module '@elamperti/pro-regular-svg-icons';
declare module '@elamperti/pro-solid-svg-icons';
