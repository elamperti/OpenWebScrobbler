export function GenericAlbumIcon({ showLabel = true }: { showLabel?: boolean }) {
  return (
    <svg
      className="albumArt"
      width="100%"
      height="100%"
      viewBox="0 0 600 600"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="bg" cx="50%" cy="45%" r="80%">
          <stop offset="0%" stopColor="#2b1a44" />
          <stop offset="100%" stopColor="#08050f" />
        </radialGradient>
      </defs>

      {/* Background */}
      <rect width="600" height="600" fill="url(#bg)" />

      {/* Concentric rings */}
      <g stroke="#4a2b63" strokeWidth="1.5" fill="none" opacity="0.65">
        <circle cx="300" cy="330" r="40" />
        <circle cx="300" cy="330" r="65" />
        <circle cx="300" cy="330" r="90" />
        <circle cx="300" cy="330" r="115" />
        <circle cx="300" cy="330" r="140" />
        <circle cx="300" cy="330" r="165" />
        <circle cx="300" cy="330" r="190" />
        <circle cx="300" cy="330" r="215" />
        <circle cx="300" cy="330" r="240" />
        <circle cx="300" cy="330" r="265" />
        <circle cx="300" cy="330" r="290" />
        <circle cx="300" cy="330" r="315" />
        <circle cx="300" cy="330" r="340" />
        <circle cx="300" cy="330" r="365" />
        <circle cx="300" cy="330" r="390" />
      </g>

      {/* Central disc */}
      <circle cx="300" cy="330" r="54" fill="#a56ac1" />

      {/* Center hole */}
      <circle cx="300" cy="330" r="14" fill="#07070a" />

      {/* Bottom-left accent bars */}
      {showLabel && (
        <>
          <rect x="70" y="500" width="120" height="6" fill="#c98ae5" />
          <rect x="70" y="516" width="70" height="6" fill="#b975d8" opacity="0.85" />
        </>
      )}
    </svg>
  );
}
