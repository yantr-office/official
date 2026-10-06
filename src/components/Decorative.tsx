import type { CSSProperties } from "react";

const COLORS = {
  electric: "#0052CC",
  tech: "#0065FF",
  ember: "#0052CC",
} as const;

export type WireColor = keyof typeof COLORS;

/**
 * Lightweight SVG "wireframe" motifs — the 2D cousins of the hero 3D
 * lattice. Reused as restrained accents across sections.
 */
export function WireShape({
  variant = "orb",
  color = "electric",
  className = "",
  style,
}: {
  variant?: "orb" | "cube" | "diamond";
  color?: WireColor;
  className?: string;
  style?: CSSProperties;
}) {
  const c = COLORS[color];
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden="true">
      {variant === "orb" && (
        <g fill="none" stroke={c} strokeOpacity="0.55" strokeWidth="1.4">
          <ellipse cx="60" cy="60" rx="52" ry="20" />
          <ellipse cx="60" cy="60" rx="20" ry="52" />
          <circle cx="60" cy="60" r="52" />
          <circle cx="60" cy="8" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="60" cy="112" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="8" cy="60" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="112" cy="60" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="60" cy="60" r="3.2" fill={c} fillOpacity="1" stroke="none" />
        </g>
      )}
      {variant === "cube" && (
        <g fill="none" stroke={c} strokeOpacity="0.6" strokeWidth="1.4">
          <rect x="30" y="30" width="60" height="60" rx="4" />
          <path d="M30 30 45 15h45v45l-15 15V30H30Z" />
          <path d="M45 15 45 75 90 75" opacity="0.4" />
          <circle cx="45" cy="15" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="90" cy="75" r="3.2" fill={c} fillOpacity="1" stroke="none" />
        </g>
      )}
      {variant === "diamond" && (
        <g fill="none" stroke={c} strokeOpacity="0.6" strokeWidth="1.4">
          <path d="M60 6 114 60 60 114 6 60Z" />
          <path d="M60 6 60 114" opacity="0.5" />
          <path d="M6 60 114 60" opacity="0.5" />
          <circle cx="60" cy="6" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="60" cy="114" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="114" cy="60" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="6" cy="60" r="3.2" fill={c} fillOpacity="1" stroke="none" />
          <circle cx="60" cy="60" r="3.4" fill={c} fillOpacity="1" stroke="none" />
        </g>
      )}
    </svg>
  );
}

/** Soft radial halo. Position/size via className (e.g. "left-0 top-0 h-[500px] w-[500px]"). */
export function GlowOrb({
  color = "electric",
  className = "",
  opacity = 0.22,
}: {
  color?: WireColor;
  className?: string;
  opacity?: number;
}) {
  const c = COLORS[color];
  return (
    <div
      aria-hidden="true"
      className={`glow-orb ${className}`}
      style={{ background: c, opacity }}
    />
  );
}

/** Faint engineering grid with a radial mask so it fades at the edges. */
export function GridBackdrop({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`absolute inset-0 ${className}`}>
      <div className="absolute inset-0 bg-grid bg-radial-fade" />
    </div>
  );
}
