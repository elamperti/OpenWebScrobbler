export {};

declare global {
  interface Window {
    // Overridden in E2E tests to stub turnstile key (sorry)
    getTurnstileSiteKey?: () => string | null;
  }
}
