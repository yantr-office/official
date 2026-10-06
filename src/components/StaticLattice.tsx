/**
 * Lightweight, dependency-free SVG lattice used as the mobile / loading
 * fallback for the hero's 3D element. Static — no animation cost on small
 * screens or while the WebGL module streams in asynchronously.
 */
export default function StaticLattice() {
  return (
    <svg
      viewBox="0 0 480 480"
      className="h-full w-full"
      role="img"
      aria-label="Decorative lattice of connected nodes representing systems scaling together"
    >
      <g fill="none" stroke="#0052CC" strokeOpacity="0.4" strokeWidth="1">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const a = (k / 8) * Math.PI * 2;
          return (
            <g key={k}>
              <line x1="240" y1="240" x2={240 + Math.cos(a) * 190} y2={240 + Math.sin(a) * 190} />
              <line
                x1={240 + Math.cos(a) * 120}
                y1={240 + Math.sin(a) * 120}
                x2={240 + Math.cos(a + 0.785) * 120}
                y2={240 + Math.sin(a + 0.785) * 120}
              />
              <line
                x1={240 + Math.cos(a) * 190}
                y1={240 + Math.sin(a) * 190}
                x2={240 + Math.cos(a + 0.35) * 190}
                y2={240 + Math.sin(a + 0.35) * 190}
              />
            </g>
          );
        })}
      </g>
      <g>
        <circle cx="240" cy="240" r="6" fill="#0052CC" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const a = (k / 8) * Math.PI * 2;
          const color = k % 3 === 0 ? "#172B4D" : k % 3 === 1 ? "#0065FF" : "#0052CC";
          return (
            <circle
              key={`o-${k}`}
              cx={240 + Math.cos(a) * 190}
              cy={240 + Math.sin(a) * 190}
              r={k % 2 === 0 ? 4.5 : 3.2}
              fill={color}
              opacity="0.9"
            />
          );
        })}
      </g>
      <circle cx="240" cy="240" r="120" stroke="#0052CC" strokeOpacity="0.25" fill="none" />
      <circle cx="240" cy="240" r="190" stroke="#0052CC" strokeOpacity="0.18" fill="none" />
    </svg>
  );
}
