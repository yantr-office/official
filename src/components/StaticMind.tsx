/**
 * Lightweight SVG fallback for the neural-mind 3D scene — used on mobile
 * and while the WebGL module streams in asynchronously. Wires carry a
 * flowing dash current plus travelling pulse dots (SMIL), so the
 * "electricity" reads even without WebGL.
 */

const WIRES = [
  "M268 150 C 330 140, 360 150, 412 132",
  "M276 190 C 335 185, 365 195, 414 186",
  "M278 228 C 335 228, 368 240, 414 240",
  "M270 266 C 330 272, 366 288, 412 296",
  "M256 302 C 315 315, 360 330, 408 348",
];

export default function StaticMind() {
  return (
    <svg
      viewBox="0 0 480 480"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a human face with a brain inside, wires connecting the brain to an interface, electricity flowing through them"
    >
      {/* interface ring */}
      <ellipse cx="414" cy="240" rx="14" ry="112" fill="none" stroke="#172B4D" strokeOpacity="0.5" strokeWidth="2" />
      <ellipse cx="414" cy="240" rx="14" ry="112" fill="none" stroke="#0065FF" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="4 6" className="mind-flow" />

      {/* human face — obsidian silhouette */}
      <g stroke="#172B4D" strokeWidth="1.5">
        <path
          d="M250 430 L 236 340
             Q 200 332, 168 322
             Q 150 316, 146 304
             Q 143 296, 149 290
             L 145 282
             Q 147 272, 139 264
             L 120 242
             Q 140 230, 138 214
             Q 136 200, 140 184
             C 150 140, 185 112, 232 108
             C 300 100, 344 148, 350 220
             C 353 268, 342 300, 334 330
             L 330 430
             L 372 478
             M 250 430
             L 196 478"
          fill="#0b0e17"
          fillOpacity="0.85"
          strokeOpacity="0.9"
        />
        <path d="M250 108 C 300 104, 332 140, 340 200" fill="none" opacity="0.5" />
        {/* shoulders base */}
        <path d="M120 478 L 380 478" fill="none" strokeOpacity="0.35" />
      </g>

      {/* brow ridge */}
      <path d="M168 216 Q 182 209, 197 215" fill="none" stroke="#0b0e17" strokeOpacity="0.8" strokeWidth="2.5" strokeLinecap="round" />

      {/* ear */}
      <g fill="none" stroke="#172B4D" strokeWidth="1.5">
        <circle cx="258" cy="244" r="11" strokeOpacity="0.7" />
        <circle cx="258" cy="244" r="4.5" stroke="#0065FF" strokeOpacity="0.8" />
      </g>

      {/* human brain — two hemispheres, longitudinal fissure */}
      <g fill="none" stroke="#0065FF" strokeWidth="1.5">
        <circle cx="212" cy="222" r="52" strokeOpacity="0.8" />
        <path
          d="M175 210 C 185 185, 215 178, 232 192 C 252 200, 256 228, 242 246 C 228 264, 198 264, 186 248 C 176 236, 170 222, 175 210 Z"
          strokeOpacity="0.9"
        />
        {/* longitudinal fissure */}
        <path d="M212 172 C 208 195, 208 248, 213 272" strokeOpacity="0.85" strokeWidth="2" />
        {/* gyri folds, mirrored per hemisphere */}
        <path d="M188 196 C 194 206, 195 224, 190 240" strokeOpacity="0.6" />
        <path d="M200 188 C 206 202, 207 232, 201 252" strokeOpacity="0.6" />
        <path d="M224 188 C 230 202, 231 232, 225 252" strokeOpacity="0.6" />
        <path d="M236 198 C 241 210, 242 228, 237 242" strokeOpacity="0.6" />
        <circle cx="212" cy="222" r="6" fill="#0052CC" stroke="none" />
      </g>

      {/* wires brain → interface */}
      <g fill="none" stroke="#0065FF" strokeWidth="1.5">
        {WIRES.map((d) => (
          <path key={d} d={d} strokeOpacity="0.45" />
        ))}
        {WIRES.map((d) => (
          <path key={`flow-${d}`} d={d} strokeOpacity="0.9" strokeDasharray="6 10" className="mind-flow" />
        ))}
      </g>

      {/* travelling electricity pulses */}
      <g fill="#7FB3FF">
        {WIRES.map((d, i) => (
          <circle key={`pulse-${d}`} r={i % 2 === 0 ? 4 : 3} opacity="0.95">
            <animateMotion dur={`${1.4 + i * 0.25}s`} repeatCount="indefinite" path={d} />
          </circle>
        ))}
      </g>

      {/* nodes on the ring */}
      <g fill="#0052CC">
        <circle cx="412" cy="132" r="4.5" />
        <circle cx="414" cy="186" r="4.5" />
        <circle cx="414" cy="240" r="4.5" />
        <circle cx="412" cy="296" r="4.5" />
        <circle cx="408" cy="348" r="4.5" />
      </g>
      <circle cx="212" cy="222" r="118" fill="none" stroke="#0052CC" strokeOpacity="0.12" strokeWidth="10" />
    </svg>
  );
}
