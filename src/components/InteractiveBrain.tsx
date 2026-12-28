"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Zap } from "lucide-react";
import { SOLUTIONS, type Solution } from "@/lib/solutions";

const SVG_NS = "http://www.w3.org/2000/svg";
const VIEW_W = 1586;
const VIEW_H = 992;
const CANVAS_MAX_W = 1200;
const STEP = 6;
const BANDS = 28;

const ELECTRICITY = [
  "M789 342 C798 311 792 287 794 262 S787 217 790 192 S788 148 790 104",
  "M786 241 C774 236 766 233 756 227 S748 213 738 210 S725 214 718 208 S720 196 706 192",
  "M795 221 C810 215 814 205 823 202 S838 204 845 195 S859 187 869 190 S882 186 888 175",
  "M785 304 C774 305 769 296 760 295 S748 301 739 296 S734 283 723 281 S705 287 696 278",
  "M798 288 C810 283 818 289 827 282 S833 269 843 266 S854 270 865 262 S880 264 890 253",
  "M777 125 Q757 133 745 121 T717 132",
  "M775 150 Q754 151 745 142 T716 151 Q697 145 687 161",
  "M763 183 Q742 175 725 180 T692 176 Q672 183 667 196",
  "M723 210 Q699 217 685 205 T652 216 Q642 213 634 226",
  "M703 245 Q682 240 669 250 T644 245 Q630 249 622 261",
  "M696 278 Q680 278 665 287 T638 282 Q624 287 619 297",
  "M739 320 Q721 316 708 328 T681 328 Q669 335 656 329",
  "M807 128 Q824 136 839 124 T865 134",
  "M808 149 Q825 152 838 143 T867 152 Q882 147 892 161",
  "M822 181 Q846 174 858 183 T889 175 Q905 181 915 198",
  "M865 209 Q887 216 901 205 T928 215 Q940 213 949 226",
  "M889 244 Q910 238 922 249 T947 245 Q960 250 969 263",
  "M891 278 Q910 277 925 287 T951 282 Q966 286 974 297",
  "M850 317 Q867 315 882 328 T911 327 Q923 335 938 329",
];

const GLASS_GLINT =
  "M547 302 C518 160 622 24 774 17 C919 9 1038 124 1034 265 C1033 313 1022 345 1003 377";

type Hotspot = {
  solution: Solution;
  left: number;
  ports: [number, number];
  palette: [number, number, number];
  color: string;
  routes: [string, string];
};

const HOTSPOTS: Hotspot[] = [
  {
    solution: SOLUTIONS[0],
    left: 6,
    ports: [195, 247],
    palette: [185, 95, 37],
    color: "#00ecff",
    routes: [
      "M719 397 C713 495 645 521 531 533 S333 540 270 562 S195 620 195 697",
      "M729 404 C723 507 653 535 538 550 S365 555 307 577 S246 627 247 697",
    ],
  },
  {
    solution: SOLUTIONS[1],
    left: 24,
    ports: [480, 529],
    palette: [272, 90, 48],
    color: "#a367ff",
    routes: [
      "M749 402 C749 493 703 544 635 563 S479 582 480 697",
      "M758 408 C757 500 711 554 651 575 S528 600 529 697",
    ],
  },
  {
    solution: SOLUTIONS[2],
    left: 42,
    ports: [767, 818],
    palette: [213, 99, 52],
    color: "#479fff",
    routes: [
      "M781 407 C780 519 778 552 771 594 S767 664 767 697",
      "M801 407 C800 519 809 554 815 595 S818 664 818 697",
    ],
  },
  {
    solution: SOLUTIONS[3],
    left: 60,
    ports: [1050, 1103],
    palette: [326, 95, 45],
    color: "#ff52bf",
    routes: [
      "M822 410 C825 499 870 551 944 576 S1052 612 1050 697",
      "M837 405 C841 491 886 535 965 558 S1102 595 1103 697",
    ],
  },
  {
    solution: SOLUTIONS[5],
    left: 78,
    ports: [1332, 1384],
    palette: [39, 98, 41],
    color: "#ffc44c",
    routes: [
      "M851 402 C857 469 883 505 941 530 C1000 558 1077 560 1148 567 C1211 574 1261 581 1290 601 C1325 625 1332 649 1332 697",
      "M866 399 C876 484 950 521 1057 536 S1268 546 1318 578 S1384 626 1384 697",
    ],
  },
];

type Stream = {
  points: { x: number; y: number }[];
  index: number;
  direction: number;
};

function sampleRoute(d: string): { x: number; y: number }[] {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  const segments = Math.max(1, Math.ceil(length / STEP));
  return Array.from({ length: segments + 1 }, (_, i) => {
    const point = path.getPointAtLength((length * i) / segments);
    return { x: point.x / VIEW_W, y: point.y / VIEW_H };
  });
}

export default function InteractiveBrain({ className = "" }: { className?: string }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const streamsRef = useRef<Stream[]>([]);
  const phaseRef = useRef(HOTSPOTS.map(() => 0));
  const activeRef = useRef(-1);
  const hoveredRef = useRef(-1);
  const selectedRef = useRef(-1);
  const blastRef = useRef<Animation[]>([]);
  const connectorRef = useRef<(Animation | undefined)[]>([]);
  const [selected, setSelected] = useState(-1);
  const [preview, setPreview] = useState(-1);

  const setActive = useCallback((index: number) => {
    activeRef.current = index;
  }, []);

  const flashConnector = useCallback((index: number) => {
    const svg = svgRef.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const connector = svg.querySelector<SVGPathElement>(`.connector-${index}`);
    if (!connector) return;
    connectorRef.current[index]?.cancel();
    connectorRef.current[index] = connector.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0 }],
      { duration: 650 },
    );
  }, []);

  const blast = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const layer = svg.querySelector<SVGGElement>(".blast-layer");
    if (!layer) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    blastRef.current.forEach((animation) => animation.cancel());
    blastRef.current = [];
    layer.replaceChildren();

    const flash = document.createElementNS(SVG_NS, "ellipse");
    flash.setAttribute("cx", "792");
    flash.setAttribute("cy", "238");
    flash.setAttribute("rx", "147");
    flash.setAttribute("ry", "109");
    flash.style.fill = "#9480ff";
    flash.style.filter = "blur(20px)";
    flash.style.opacity = "0";
    layer.append(flash);
    blastRef.current.push(
      flash.animate([{ opacity: 0 }, { opacity: 0.58, offset: 0.19 }, { opacity: 0 }], 620),
    );
    if (reduced) return;

    const sendPulse = (d: string, delay: number, duration: number, color: string) => {
      const trace = document.createElementNS(SVG_NS, "path");
      trace.setAttribute("class", "blast-trace");
      trace.setAttribute("d", d);
      trace.setAttribute("pathLength", "100");
      trace.style.stroke = color;
      trace.style.strokeDasharray = "12 110";
      layer.append(trace);
      blastRef.current.push(
        trace.animate(
          [
            { strokeDashoffset: "12", opacity: 0 },
            { opacity: 1, offset: 0.12 },
            { opacity: 0.9, offset: 0.84 },
            { strokeDashoffset: "-100", opacity: 0 },
          ],
          { delay, duration, easing: "linear" },
        ),
      );
    };

    svg.querySelectorAll<SVGPathElement>(".electricity path").forEach((path, index) => {
      sendPulse(path.getAttribute("d") ?? "", 35 + index * 13, 420, "#e9e3ff");
    });

    HOTSPOTS.forEach((hotspot, index) => {
      const delay = 460 + index * 35;
      hotspot.routes.forEach((route) => sendPulse(route, delay, 650, hotspot.color));
      const glow = document.createElementNS(SVG_NS, "rect");
      glow.setAttribute("x", String(hotspot.left * 15.86 + 3));
      glow.setAttribute("y", "735");
      glow.setAttribute("width", "245");
      glow.setAttribute("height", "155");
      glow.setAttribute("rx", "29");
      glow.style.fill = hotspot.color;
      glow.style.opacity = "0";
      layer.append(glow);
      blastRef.current.push(
        glow.animate(
          [{ opacity: 0 }, { opacity: 0.42, offset: 0.23 }, { opacity: 0 }],
          { delay: delay + 590, duration: 760 },
        ),
      );
    });
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    if (!scene || !canvas) return;

    streamsRef.current = HOTSPOTS.flatMap((hotspot, index) =>
      hotspot.routes.map((route, channel) => ({
        points: sampleRoute(route),
        index,
        direction: channel ? -1 : 1,
      })),
    );

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;
    const blasts = blastRef.current;
    const connectors = connectorRef.current;
    const mask = new window.Image();
    mask.src = "/brain-flow-mask.webp";
    mask.decoding = "async";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let raf = 0;
    let previousFrame = 0;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      context.clearRect(0, 0, width, height);
      const scale = width / VIEW_W;
      context.lineCap = "round";
      context.lineWidth = 16 * scale;

      for (const { points, direction, index } of streamsRef.current) {
        const [hue, saturation, base] = HOTSPOTS[index].palette;
        const progress = reducedMotion.matches ? 0 : phaseRef.current[index] * direction;
        const contrast = index === 2 ? 33 : activeRef.current === index ? 23 : 19;
        const total = points.length - 1;
        const stride = Math.max(1, Math.ceil(total / BANDS));

        for (let start = 0; start < total; start += stride) {
          const end = Math.min(total, start + stride);
          const mid = (start + end) * 0.5;
          const phase = (mid * 2) / 8 - progress + index * 1.3;
          const wave = Math.sin(phase) * 0.68 + Math.sin(phase * 2.3) * 0.32;
          const lightness = base + wave * contrast;
          context.strokeStyle = `hsl(${hue + wave * 10} ${saturation}% ${lightness}%)`;
          context.beginPath();
          context.moveTo(points[start].x * width, points[start].y * height);
          for (let i = start + 1; i <= end; i++) {
            context.lineTo(points[i].x * width, points[i].y * height);
          }
          context.stroke();
        }
      }

      if (mask.complete && mask.naturalWidth > 0) {
        context.globalCompositeOperation = "destination-in";
        context.drawImage(mask, 0, 0, width, height);
        context.globalCompositeOperation = "source-over";
      }
    };

    const frame = (time: number) => {
      if (!visible || document.hidden || reducedMotion.matches) {
        raf = 0;
        return;
      }
      const elapsed = Math.min(50, time - (previousFrame || time));
      previousFrame = time;
      phaseRef.current.forEach((phase, index) => {
        phaseRef.current[index] = phase + (elapsed / 530) * (hoveredRef.current === index ? 2 : 1);
      });
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reducedMotion.matches) {
        draw();
        return;
      }
      if (!raf && visible && !document.hidden) {
        previousFrame = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const resize = () => {
      const rect = scene.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.min(Math.round(rect.width * dpr), CANVAS_MAX_W);
      const height = Math.round((width * VIEW_H) / VIEW_W);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      draw();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { rootMargin: "120px" },
    );
    observer.observe(scene);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(scene);
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => {
      stop();
      start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);
    mask.addEventListener("load", draw);

    resize();
    start();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
      mask.removeEventListener("load", draw);
      blasts.forEach((animation) => animation.cancel());
      connectors.forEach((animation) => animation?.cancel());
    };
  }, []);

  const handleSelect = (index: number) => {
    selectedRef.current = index;
    setSelected(index);
    setPreview(index);
    setActive(index);
  };

  const shown = preview >= 0 ? preview : selected;
  const shownHotspot = shown >= 0 ? HOTSPOTS[shown] : null;
  const shownSolution = shownHotspot?.solution ?? null;

  return (
    <div className={`flex flex-col ${className}`}>
      <div
        ref={sceneRef}
        className="relative aspect-[1586/992] w-full overflow-hidden rounded-2xl border border-slate-900/10 bg-[#cfe4fb] shadow-card [contain:layout_paint]"
        aria-label="One brain, five interactive solution pathways"
      >
        <Image
          src="/brain-flow.webp"
          alt="A human brain inside a glass sphere with colored liquid tubes flowing down to five services"
          width={VIEW_W}
          height={VIEW_H}
          unoptimized
          decoding="async"
          className="block h-full w-full select-none object-fill"
          draggable={false}
        />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g className="electricity">
            {ELECTRICITY.map((d, index) => (
              <path
                key={d}
                className={index >= 5 ? "branch" : undefined}
                style={{
                  animationDelay: `${-((index >= 5 ? index - 5 : 0) * 0.21 + (index < 5 ? index * 0.13 : 0)).toFixed(2)}s`,
                }}
                pathLength="100"
                d={d}
              />
            ))}
          </g>
          <path className="glass-glint" pathLength="100" d={GLASS_GLINT} />
          {HOTSPOTS.map((hotspot, index) => {
            const [leftPort, rightPort] = hotspot.ports;
            return (
              <path
                key={`connector-${index}`}
                className={`connector-glow connector-${index}`}
                d={`M${leftPort - 8} 706 h16 M${rightPort - 8} 706 h16`}
                stroke={hotspot.color}
              />
            );
          })}
          <g className="blast-layer" />
        </svg>

        <button
          type="button"
          onClick={() => {
            blast();
            const next = (selectedRef.current + 1) % HOTSPOTS.length;
            flashConnector(next);
            handleSelect(next);
          }}
          aria-label="Pulse the brain to explore solutions"
          className="brain-trigger group absolute left-[36.5%] top-[7%] h-[32%] w-[27%] cursor-pointer rounded-[48%] border-0 bg-transparent transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
        >
          <span className="pointer-events-none absolute inset-0 rounded-[48%] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
        </button>

        {HOTSPOTS.map((hotspot, index) => (
          <Link
            key={hotspot.solution.slug}
            href={hotspot.solution.url}
            aria-label={`${hotspot.solution.title} — ${hotspot.solution.tagline}`}
            data-active={shown === index ? "true" : "false"}
            style={{ left: `${hotspot.left}%` }}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") {
                hoveredRef.current = index;
                setPreview(index);
                setActive(index);
                flashConnector(index);
              }
            }}
            onPointerLeave={() => {
              if (hoveredRef.current === index) hoveredRef.current = -1;
              setPreview(-1);
              setActive(selectedRef.current);
            }}
            onFocus={() => {
              setPreview(index);
              setActive(index);
              flashConnector(index);
            }}
            onBlur={() => {
              setPreview(-1);
              setActive(selectedRef.current);
            }}
            onClick={() => {
              flashConnector(index);
              handleSelect(index);
            }}
            className="service absolute top-[73.6%] h-[17%] w-[16%] hidden rounded-[14%] border-0 bg-transparent transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_22px_rgba(255,255,255,0.95)] data-[active=true]:shadow-[0_0_22px_rgba(255,255,255,0.95)] sm:block"
          />
        ))}

        <nav aria-label="Our solutions" className="absolute left-0 top-0">
          <ul className="m-0 list-none p-0">
            {SOLUTIONS.map((solution) => (
              <li key={solution.slug} className="m-0 p-0">
                <Link
                  href={solution.url}
                  className="sr-only rounded-full focus:not-sr-only focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-mist focus:shadow-card"
                >
                  {solution.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-900/10 bg-surface/70 px-4 py-3 sm:hidden">
        <div className="min-w-0">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-tech/80">
            {shownSolution ? "Selected solution" : "Explore a solution"}
          </p>
          <p className="truncate font-display text-sm font-bold text-mist">
            {shownSolution?.title ?? "Tap the brain or a service"}
          </p>
        </div>
        {shownSolution && (
          <Link
            href={shownSolution.url}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-electric px-3 py-1.5 text-xs font-semibold text-white"
          >
            Explore <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden" aria-label="Solutions">
        {SOLUTIONS.map((solution) => (
          <Link
            key={solution.slug}
            href={solution.url}
            className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-surface/70 px-3 py-2 text-left text-xs font-semibold text-mist transition-colors hover:border-electric/50 hover:bg-electric/5"
          >
            <span className="truncate">{solution.title}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-tech" />
          </Link>
        ))}
      </div>

      <div className="mt-3 hidden items-center justify-between gap-4 rounded-xl border border-slate-900/10 bg-surface/70 px-4 py-3 sm:flex">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-electric/10 text-electric">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-tech/80">
              {shownSolution ? "Selected solution" : "One brain · five pathways"}
            </p>
            <p className="truncate font-display text-sm font-bold text-mist">
              {shownSolution?.title ?? "Click the brain or a glowing tube"}
            </p>
          </div>
        </div>
        {shownSolution ? (
          <Link
            href={shownSolution.url}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-electric/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-electric transition-colors hover:bg-electric hover:text-white"
          >
            Explore solution
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        ) : (
          <span className="hidden shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-subtle lg:inline">
            {SOLUTIONS.length} solutions
          </span>
        )}
      </div>
    </div>
  );
}
