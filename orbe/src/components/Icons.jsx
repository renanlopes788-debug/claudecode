export const Arrow = ({ className = 'arrow', dir = 'right' }) => {
  const rot = { right: 0, down: 90, left: 180, up: -90, ne: -45 }[dir];
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{ transform: rot ? `rotate(${rot}deg)` : undefined }}>
      <path d="M3 12h17M13.5 5.5 20 12l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Close = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** Small ring — echoes the logo in bullets and progress details. */
export const Ring = ({ className = '', progress }) => (
  <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
    {progress !== undefined && (
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray={113.1}
        strokeDashoffset={113.1 * (1 - progress)}
        transform="rotate(-90 20 20)"
      />
    )}
  </svg>
);
