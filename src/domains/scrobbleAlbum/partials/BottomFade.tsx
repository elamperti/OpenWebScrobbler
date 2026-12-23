/** Gradient that blends content into the page background, hinting that it continues below */
export default function BottomFade({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none h-12 bg-linear-to-t from-base-100 to-transparent ${className}`}
    />
  );
}
