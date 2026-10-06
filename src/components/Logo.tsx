type LogoProps = {
  className?: string;
  showWordmark?: boolean;
};

/**
 * Yantr wordmark + "lattice" glyph. The mark depicts three connected
 * nodes inside a rotated square — systems connecting and scaling.
 */
export default function Logo({ className = "", showWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
        role="img"
      >
        <defs>
          <linearGradient id="vl-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0052CC" />
            <stop offset="1" stopColor="#0065FF" />
          </linearGradient>
        </defs>
        <rect
          x="9.4"
          y="9.4"
          width="21.2"
          height="21.2"
          rx="5"
          transform="rotate(45 20 20)"
          fill="none"
          stroke="url(#vl-mark)"
          strokeWidth="1.8"
        />
        <path
          d="M20 11 L29 24 L20 29 L11 24 Z"
          fill="none"
          stroke="rgb(23 43 77 / 0.4)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="11" r="2.6" fill="#0052CC" />
        <circle cx="29" cy="24" r="2.6" fill="#0065FF" />
        <circle cx="11" cy="24" r="2.6" fill="#172B4D" />
      </svg>
      {showWordmark && (
        <span className="leading-none">
          <span className="font-display text-[1.35rem] font-bold tracking-tight text-mist">
            YANTR
          </span>
        </span>
      )}
    </span>
  );
}
