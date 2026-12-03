"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mic, MicOff } from "lucide-react";

/*
  ── Nucleo JARVIS ────────────────────────────────────────────────────────
  Replica gli anelli concentrici dell'art direction (ruggine → arancio →
  nucleo ghiaccio) come orb "arc reactor" dell'assistente. Gli anelli
  ruotano in senso alternato; in ascolto il nucleo pulsa ed emette onde.
  Tutte le animazioni rispettano prefers-reduced-motion.
*/

const ICE = "#B0CEE2";
const ORANGE = "#E95D2C";
const RUST = "#A63E1B";
const STEEL = "#45586C";

function Ticks({ count, radius, color, opacity }: { count: number; radius: number; color: string; opacity: number }) {
  /* Coordinate arrotondate: evita mismatch di hydration per il floating point
     (Math.cos/sin differisce di 1 ULP tra server e browser). */
  const r = (n: number) => Number(n.toFixed(2));
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const long = i % 5 === 0;
        const r1 = radius;
        const r2 = radius + (long ? 7 : 4);
        return (
          <line
            key={i}
            x1={r(120 + Math.cos(a) * r1)}
            y1={r(120 + Math.sin(a) * r1)}
            x2={r(120 + Math.cos(a) * r2)}
            y2={r(120 + Math.sin(a) * r2)}
            stroke={color}
            strokeWidth={long ? 1.6 : 0.8}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function Waveform({ active }: { active: boolean }) {
  const bars = 16;
  return (
    <div aria-hidden className="flex h-6 items-center justify-center gap-[3px]">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[2.5px] rounded-full"
          style={{ background: i % 3 === 0 ? ORANGE : ICE }}
          animate={
            active
              ? { height: [5, 10 + ((i * 7) % 14), 5], opacity: [0.5, 1, 0.5] }
              : { height: 5, opacity: 0.35 }
          }
          transition={
            active
              ? {
                  duration: 0.9 + ((i % 5) * 0.12),
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.05,
                }
              : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}

export interface JarvisCoreProps {
  listening: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function JarvisCore({ listening, onToggle, compact = false }: JarvisCoreProps) {
  const reduce = useReducedMotion();
  const spin = (duration: number) =>
    reduce ? {} : { duration, repeat: Infinity, ease: "linear" as const };

  const size = compact ? 190 : 264;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* alone di fondo */}
        <motion.div
          aria-hidden
          className="jv-core-glow pointer-events-none absolute -inset-10 rounded-full"
          animate={
            reduce
              ? { opacity: 0.55 }
              : listening
                ? { opacity: [0.55, 0.9, 0.55], scale: [0.96, 1.04, 0.96] }
                : { opacity: [0.4, 0.6, 0.4], scale: [1, 1.015, 1] }
          }
          transition={{ duration: listening ? 2.2 : 5.5, repeat: Infinity, ease: "easeInOut" }}
        />

        <button
          type="button"
          onClick={onToggle}
          aria-pressed={listening}
          aria-label={
            listening
              ? "Ferma l'ascolto dell'assistente JARVIS"
              : "Attiva l'ascolto vocale dell'assistente JARVIS"
          }
          className="group relative block cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#B0CEE2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A2730]"
          style={{ width: size, height: size }}
        >
          <motion.svg
            viewBox="0 0 240 240"
            width={size}
            height={size}
            whileHover={reduce ? undefined : { scale: 1.02 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
          >
            <defs>
              <radialGradient id="jv-core-fill" cx="50%" cy="42%" r="65%">
                <stop offset="0%" stopColor="#E7F2FA" />
                <stop offset="55%" stopColor={ICE} />
                <stop offset="100%" stopColor="#5E7E99" />
              </radialGradient>
              <filter id="jv-blur" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>

            {/* anello esterno — ruggine, tratto segmentato */}
            <circle cx="120" cy="120" r="112" fill="none" stroke={RUST} strokeOpacity="0.16" strokeWidth="7" />
            <motion.g
              style={{ originX: "120px", originY: "120px" }}
              animate={{ rotate: 360 }}
              transition={spin(46)}
            >
              <circle
                cx="120"
                cy="120"
                r="112"
                fill="none"
                stroke={RUST}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="70 26"
                strokeOpacity="0.85"
              />
              <circle
                cx="120"
                cy="120"
                r="112"
                fill="none"
                stroke={RUST}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="10 86"
                strokeDashoffset="44"
                strokeOpacity="0.5"
              />
            </motion.g>

            {/* anello medio — arancio, contro-rotazione */}
            <circle cx="120" cy="120" r="93" fill="none" stroke={ORANGE} strokeOpacity="0.14" strokeWidth="10" />
            <motion.g
              style={{ originX: "120px", originY: "120px" }}
              animate={{ rotate: -360 }}
              transition={spin(28)}
            >
              <circle
                cx="120"
                cy="120"
                r="93"
                fill="none"
                stroke={ORANGE}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="150 96"
                strokeOpacity="0.9"
              />
            </motion.g>

            {/* tacche strutturali + anello acciaio */}
            <circle cx="120" cy="120" r="74" fill="none" stroke={STEEL} strokeOpacity="0.6" strokeWidth="1" />
            <motion.g
              style={{ originX: "120px", originY: "120px" }}
              animate={{ rotate: 360 }}
              transition={spin(90)}
            >
              <Ticks count={60} radius={74} color={ICE} opacity={0.28} />
            </motion.g>

            {/* onde d'ascolto */}
            <AnimatePresence>
              {listening && !reduce && (
                <>
                  {[0, 1, 2].map((i) => (
                    <motion.circle
                      key={`ripple-${i}`}
                      cx="120"
                      cy="120"
                      r="58"
                      fill="none"
                      stroke={ICE}
                      strokeWidth="1.5"
                      initial={{ opacity: 0.55, scale: 1 }}
                      animate={{ opacity: 0, scale: 2.05 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
                      style={{ originX: "120px", originY: "120px" }}
                    />
                  ))}
                </>
              )}
            </AnimatePresence>

            {/* nucleo — ghiaccio */}
            <motion.g
              style={{ originX: "120px", originY: "120px" }}
              animate={reduce ? {} : { scale: listening ? [1, 1.06, 1] : [1, 1.02, 1] }}
              transition={{ duration: listening ? 1.6 : 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <circle cx="120" cy="120" r="48" fill={ICE} opacity="0.28" filter="url(#jv-blur)" />
              <circle cx="120" cy="120" r="44" fill="url(#jv-core-fill)" />
              <circle cx="120" cy="120" r="44" fill="none" stroke={ICE} strokeWidth="1" strokeOpacity="0.9" />
              <motion.circle
                cx="120"
                cy="120"
                r="30"
                fill="none"
                stroke="#1A2730"
                strokeWidth="1.5"
                strokeDasharray="6 8"
                opacity="0.5"
                animate={{ rotate: 360 }}
                transition={spin(listening ? 8 : 18)}
                style={{ originX: "120px", originY: "120px" }}
              />
              <circle cx="120" cy="120" r="12" fill="#1A2730" opacity={listening ? 0.85 : 0.55} />
              <motion.circle
                cx="120"
                cy="120"
                r={listening ? 6 : 5}
                fill={listening ? ORANGE : ICE}
                animate={listening && !reduce ? { opacity: [1, 0.55, 1] } : { opacity: 1 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.g>
          </motion.svg>

          {/* pulsante microfono centrale */}
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <motion.span
              className="flex items-center justify-center rounded-full"
              style={{
                width: 40,
                height: 40,
                background: listening ? "rgba(233,93,44,0.18)" : "rgba(176,206,226,0.12)",
                border: `1px solid ${listening ? "rgba(233,93,44,0.75)" : "rgba(176,206,226,0.5)"}`,
              }}
              whileHover={reduce ? undefined : { scale: 1.12 }}
            >
              {listening ? (
                <Mic className="h-4 w-4 text-[#E95D2C]" aria-hidden />
              ) : (
                <MicOff className="h-4 w-4 text-[#B0CEE2]" aria-hidden />
              )}
            </motion.span>
          </span>
        </button>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          <motion.span
            className="h-2 w-2 rounded-full"
            style={{ background: listening ? ORANGE : ICE }}
            animate={listening && !reduce ? { opacity: [1, 0.4, 1] } : { opacity: 0.8 }}
            transition={{ duration: 1.4, repeat: Infinity }}
          />
          <span className="jv-label" style={{ color: listening ? ORANGE : "var(--jv-text-dim)" }}>
            {listening ? "In ascolto · italiano" : "Pronto · tocca per parlare"}
          </span>
        </div>
        <Waveform active={listening} />
      </div>
    </div>
  );
}
