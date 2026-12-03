"use client";

import { animate, stagger, svg } from "animejs";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/*
  Anime.js e Motion hanno ruoli separati in questa interfaccia:
  · Motion gestisce ciò che dipende dallo stato React (presenza, layout,
    molle, gesti, valori derivati).
  · Anime.js gestisce le coreografie imperative sull'SVG: tracciamento dei
    settori, corpi che percorrono l'ellisse, forma d'onda della voce.
  Entrambe le librerie si fermano con prefers-reduced-motion.
*/

/* ── Tracciamento dei settori: la banda si disegna lungo l'arco ──────── */

export function useDrawOnSectors(
  containerRef: React.RefObject<SVGElement | null>,
  { duration, delay = 0 }: { duration: number; delay?: number },
) {
  const reduce = useReducedMotion();
  useEffect(() => {
    const root = containerRef.current;
    if (!root || reduce) return;
    const paths = root.querySelectorAll<SVGPathElement>("path.jv-arc");
    if (paths.length === 0) return;
    const anim = animate(svg.createDrawable(paths), {
      draw: ["0 0", "0 1"],
      ease: "inOutQuad",
      duration,
      delay: stagger(110, { start: delay }),
    });
    return () => {
      anim.revert();
    };
  }, [containerRef, duration, delay, reduce]);
}

/* ── Segnali che percorrono l'ellisse (una luce per ogni settore) ────── */

export function OrbitTravelers({
  d,
  count,
  duration,
  color,
  radius = 5,
}: {
  /** Tracciato chiuso dell'ellisse, nelle stesse coordinate del viewBox. */
  d: string;
  count: number;
  /** Durata di un giro completo, in millisecondi. */
  duration: number;
  color: string;
  radius?: number;
}) {
  const reduce = useReducedMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const dotsRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const group = dotsRef.current;
    if (!path || !group || reduce) return;
    const dots = Array.from(group.querySelectorAll<SVGCircleElement>("circle"));
    const runs = dots.map((dot, i) => {
      const { translateX, translateY } = svg.createMotionPath(path, i / count);
      return animate(dot, {
        translateX,
        translateY,
        ease: "linear",
        duration,
        loop: true,
      });
    });
    return () => {
      runs.forEach((r) => r.revert());
    };
  }, [count, duration, reduce, d]);

  if (reduce) return null;

  return (
    <g aria-hidden>
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      <g ref={dotsRef}>
        {Array.from({ length: count }).map((_, i) => (
          <circle
            key={i}
            r={radius}
            cx={0}
            cy={0}
            fill={color}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        ))}
      </g>
    </g>
  );
}

/* ── Forma d'onda della voce ─────────────────────────────────────────── */

const BAR_COUNT = 16;

export function Waveform({
  active,
  accent,
  base,
}: {
  active: boolean;
  accent: string;
  base: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const bars = Array.from(root.querySelectorAll<HTMLElement>("span"));
    if (!active || reduce) {
      const settle = animate(bars, {
        height: "5px",
        opacity: 0.35,
        duration: reduce ? 0 : 300,
        ease: "outQuad",
      });
      return () => {
        settle.pause();
      };
    }
    const runs = bars.map((bar, i) =>
      animate(bar, {
        height: ["5px", `${10 + ((i * 7) % 14)}px`],
        opacity: [0.5, 1],
        duration: 450 + (i % 5) * 60,
        delay: i * 50,
        ease: "inOutSine",
        alternate: true,
        loop: true,
      }),
    );
    return () => {
      runs.forEach((r) => r.pause());
    };
  }, [active, reduce]);

  return (
    <div ref={ref} aria-hidden className="flex h-6 items-center justify-center gap-[3px]">
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <span
          key={i}
          className="w-[2.5px] rounded-full"
          style={{ background: i % 3 === 0 ? accent : base, height: 5, opacity: 0.35 }}
        />
      ))}
    </div>
  );
}
