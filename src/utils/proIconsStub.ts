// Resolved in place of @elamperti/pro-*-svg-icons when the licensed packages
// aren't installed (see the alias in vite.config.mjs). Consumers import this as
// a namespace (`import * as pro`) and read `pro.faXxx`; since those names don't
// exist here every access is `undefined`, so callers fall back to the free icon.
export default new Proxy({}, { get: () => undefined });
