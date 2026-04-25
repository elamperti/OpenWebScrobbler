import Toast from './Toast';
import { MAX_VISIBLE_TOASTS } from './constants';
import { useToast } from './ToastContext';

// Fixed bottom-right stack. Render once near the app root, inside a ToastProvider.
export default function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  // Show the newest few; collapse the rest into a "+N more" indicator on top.
  const visible = toasts.slice(-MAX_VISIBLE_TOASTS);
  const hiddenCount = toasts.length - visible.length;

  /* z above DaisyUI's modal layer (z-index: 999) so toasts show over open modals */
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-1100 flex flex-col items-end gap-2">
      {hiddenCount > 0 && (
        <div className="ows-toast rounded-full border border-(--border-hairline) bg-surface-2 px-3 py-1 text-xs text-(--muted) shadow-lg shadow-black/40">
          +{hiddenCount} more
        </div>
      )}
      {visible.map((toast) => (
        <Toast key={toast.id} alert={toast} isLeaving={toast.leaving} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
