import { SOLUTIONS } from "@/lib/solutions";

/**
 * Lightweight static placeholder for the brain + nine service orbs scene.
 * Shown while the WebGL chunk streams in (and as the no-JS fallback), so the
 * section never renders as an empty box.
 */

const TOP = [160, 240, 320, 400, 480];
const BOTTOM = [200, 280, 360, 440];

const ORBS = [
  ...TOP.map((x, i) => ({ x, y: 336, color: SOLUTIONS[i].color })),
  ...BOTTOM.map((x, i) => ({ x, y: 436, color: SOLUTIONS[i + 5].color })),
];

export default function StaticBrainOrbs() {
  return (
    <svg
      viewBox="0 0 640 500"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a brain inside a glass dome with nine glowing cables fanning out to service orbs"
    >
      <defs>
        <radialGradient id="sbo-dome" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#d7e2f7" stopOpacity="0.35" />
        </radialGradient>
      </defs>

      {/* glass dome */}
      <path
        d="M212 214 A108 108 0 0 1 428 214"
        fill="url(#sbo-dome)"
        stroke="#b9c8e8"
        strokeWidth="2"
      />
      <line x1="204" y1="214" x2="436" y2="214" stroke="#9fb2da" strokeWidth="4" strokeLinecap="round" />

      {/* brain */}
      <g fill="#efeaff" stroke="#8f7fc4" strokeWidth="2">
        <path d="M318 132 C 296 116, 262 124, 254 150 C 244 174, 258 200, 286 204 C 304 206, 316 196, 318 184 Z" />
        <path d="M322 132 C 344 116, 378 124, 386 150 C 396 174, 382 200, 354 204 C 336 206, 324 196, 322 184 Z" />
      </g>
      <g fill="none" stroke="#a99bd6" strokeWidth="1.6" strokeLinecap="round">
        <path d="M276 142 C 288 154, 284 176, 272 188" />
        <path d="M300 138 C 310 156, 306 180, 296 196" />
        <path d="M364 142 C 352 154, 356 176, 368 188" />
        <path d="M340 138 C 330 156, 334 180, 344 196" />
        <path d="M320 128 L 320 200" stroke="#8f7fc4" strokeWidth="2.2" />
      </g>

      {/* fibre-optic cables */}
      <g fill="none" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
        {ORBS.map((orb) => (
          <path
            key={`c-${orb.x}-${orb.y}`}
            d={`M320 214 C 320 268, ${orb.x} 272, ${orb.x} ${orb.y - 22}`}
            stroke={orb.color}
          />
        ))}
      </g>

      {/* service orbs */}
      {ORBS.map((orb) => (
        <g key={`o-${orb.x}-${orb.y}`}>
          <circle cx={orb.x} cy={orb.y} r="21" fill={orb.color} fillOpacity="0.14" stroke={orb.color} strokeWidth="2.5" />
          <circle cx={orb.x} cy={orb.y} r="8" fill={orb.color} />
        </g>
      ))}
    </svg>
  );
}
