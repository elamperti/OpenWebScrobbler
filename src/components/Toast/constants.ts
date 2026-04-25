// Toast enter/leave timing.
// Keep TOAST_FADE_OUT_MS in sync with the fade-out duration in Toast.css
// (.ows-toast--leaving): the provider waits this long after a toast is dismissed
// before unmounting it, so the fade-out has time to play.
export const TOAST_FADE_OUT_MS = 400;

// How many toasts to render at once. Any extra are collapsed into a "+N more"
// indicator so a flood of toasts can't cover the whole screen.
export const MAX_VISIBLE_TOASTS = 3;
