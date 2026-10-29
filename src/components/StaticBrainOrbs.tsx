import { SOLUTIONS } from "@/lib/solutions";

/**
 * Lightweight static placeholder for the brain and service-node scene.
 * Shown while the WebGL chunk streams in (and as the no-JS fallback), so the
 * section never renders as an empty box.
 */

const ORBS = SOLUTIONS.map((solution, index) => ({
  index,
  x: 320 + ((index % 3) - 1) * 120,
  y: 336 + Math.floor(index / 3) * 100,
  color: solution.color,
}));
const WIRES = [...ORBS].sort((a, b) => a.x - b.x || b.y - a.y);

export default function StaticBrainOrbs() {
  return (
    <svg
      viewBox="0 0 640 500"
      className="h-full w-full"
      role="img"
      aria-label={`Illustration of a brain inside a glass dome with ${SOLUTIONS.length} glowing cables fanning out to service orbs`}
    >
      <defs>
        <radialGradient id="sbo-dome" cx="48%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="75%" stopColor="#dbe7f8" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#b8c9e6" stopOpacity="0.3" />
        </radialGradient>
        <radialGradient id="sbo-brain" cx="42%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#f0edf5" />
          <stop offset="65%" stopColor="#c9c4d2" />
          <stop offset="100%" stopColor="#8e899b" />
        </radialGradient>
        <linearGradient id="sbo-base" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.74" />
          <stop offset="50%" stopColor="#bfd0ea" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#8fa9d0" stopOpacity="0.54" />
        </linearGradient>
        <linearGradient id="sbo-seam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#68cfff" />
          <stop offset="100%" stopColor="#e78bff" />
        </linearGradient>
        <filter id="sbo-soft-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Glass cloche and the clear pedestal that seats it. */}
      <path
        d="M201 218 A119 119 0 0 1 439 218"
        fill="url(#sbo-dome)"
        stroke="#b4c7e6"
        strokeWidth="2.2"
      />
      <path d="M224 136 Q246 101 279 91" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
      <path d="M212 176 Q208 190 208 205" fill="none" stroke="#d7e6fb" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="320" cy="219" rx="120" ry="12" fill="url(#sbo-base)" stroke="#a9bddc" strokeWidth="2" />
      <path d="M217 219 L220 233 Q320 249 420 233 L423 219" fill="url(#sbo-base)" stroke="#a9bddc" strokeWidth="1.5" />
      <ellipse cx="320" cy="233" rx="100" ry="10" fill="none" stroke="#93add3" strokeWidth="1.5" opacity="0.72" />

      {/* Posterior cerebellum and brain stem. */}
      <g fill="url(#sbo-brain)" stroke="#928b9f" strokeWidth="1.2">
        <path d="M286 188 Q320 177 354 188 Q369 202 354 216 Q340 226 320 220 Q300 226 286 216 Q271 202 286 188Z" />
        <path d="M309 213 Q320 207 331 213 L328 239 Q320 247 312 239Z" />
      </g>
      <g fill="none" stroke="#777183" strokeWidth="1" strokeLinecap="round" opacity="0.82">
        <path d="M286 196 Q308 200 345 194" />
        <path d="M280 202 Q311 208 359 199" />
        <path d="M285 209 Q318 214 351 206" />
      </g>

      {/* Two soft-satin hemispheres with a narrow illuminated fissure. */}
      <g fill="url(#sbo-brain)" stroke="#8e8999" strokeWidth="1.4">
        <path d="M317 121 C304 112 287 112 276 120 C267 119 257 126 254 136 C243 143 242 158 249 168 C242 181 250 194 263 198 C273 210 291 211 303 203 C312 200 318 190 318 178 Z" />
        <path d="M323 121 C336 112 353 112 364 120 C373 119 383 126 386 136 C397 143 398 158 391 168 C398 181 390 194 377 198 C367 210 349 211 337 203 C328 200 322 190 322 178 Z" />
      </g>
      <g fill="none" stroke="#797385" strokeWidth="1.15" strokeLinecap="round" opacity="0.76">
        <path d="M274 128 C286 132 289 140 283 147 C277 153 265 151 262 160" />
        <path d="M256 166 C268 161 279 166 280 174 C281 182 271 186 267 193" />
        <path d="M292 121 C301 129 302 138 296 145 C290 151 292 160 299 164" />
        <path d="M287 169 C298 166 306 173 303 182 C300 190 292 193 289 200" />
        <path d="M309 132 C313 140 308 147 312 153" />
        <path d="M370 128 C358 132 355 140 361 147 C367 153 379 151 382 160" />
        <path d="M388 166 C376 161 365 166 364 174 C363 182 373 186 377 193" />
        <path d="M352 121 C343 129 342 138 348 145 C354 151 352 160 345 164" />
        <path d="M357 169 C346 166 338 173 341 182 C344 190 352 193 355 200" />
        <path d="M331 132 C327 140 332 147 328 153" />
      </g>
      <path d="M320 119 C317 140 324 153 319 169 C316 181 320 193 320 202" fill="none" stroke="url(#sbo-seam)" strokeWidth="2.2" filter="url(#sbo-soft-glow)" opacity="0.8" />

      {/* One smooth cable path per node. */}
      <g fill="none" strokeWidth="3.5" strokeLinecap="round" opacity="0.88" filter="url(#sbo-soft-glow)">
        {WIRES.map((orb, index) => {
          const anchorX = 280 + (index / Math.max(WIRES.length - 1, 1)) * 80;
          return (
          <path
            key={`wire-${orb.index}`}
            d={`M${anchorX} 205 C ${anchorX} 247, ${orb.x} ${orb.y - 64}, ${orb.x} ${orb.y - 22}`}
            stroke={orb.color}
          />
          );
        })}
      </g>

      {/* service orbs */}
      {ORBS.map((orb) => (
        <g key={`o-${orb.x}-${orb.y}`}>
          <circle cx={orb.x} cy={orb.y} r="21" fill="#ffffff" fillOpacity="0.7" stroke={orb.color} strokeOpacity="0.8" strokeWidth="2.5" />
          <circle cx={orb.x} cy={orb.y} r="8" fill={orb.color} fillOpacity="0.74" />
        </g>
      ))}
    </svg>
  );
}
