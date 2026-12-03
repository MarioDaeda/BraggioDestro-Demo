"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  Film,
  MonitorDot,
  Settings,
  Users,
  Video,
  Wallet,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from "lucide-react";
import { JarvisCore } from "./jarvis-core";
import {
  DEADLINES,
  FINANCE_BY_ENTITY,
  MEETINGS_TODAY,
  OPERATIONS,
  VIDEO_PIPELINE,
  type EntityId,
} from "@/lib/jarvis/data";
import { fmtDate, fmtEURCompact, fmtWeekday, greeting } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

/*
  ── Navigazione orbitale ("schermata unica esplorabile") ────────────────
  I cerchi concentrici dell'art direction SONO la navigazione:
    · anello esterno (ruggine)  → blocco Operativo: riunioni, postazioni, video, crm;
    · anello medio  (arancio)   → coordinate di controllo: finanza, scadenze, impostazioni;
    · nucleo centrale (ghiaccio) → Home: posizione attuale, assistente vocale.
  Esplorazione tridimensionale (mitigazioni dalla ricerca di usabilità):
    · parallasse leggera col puntatore (±6°, molle smorzate — mai camera libera);
    · zoom di profondità limitato 0–100% con la rotella (solo sul dato, mai libero);
    · etichette testuali sempre visibili su ogni settore + barra laterale sincronizzata
      come elenco testuale di supporto (la ricerca raccomanda l'affiancamento);
    · transizione di ingresso moderata, rispetto di prefers-reduced-motion.
  Tutto il movimento passa da Motion (molli, transform e filter accelerati).
*/

/* ── Geometria degli anelli (viewBox 1000×1000, 0° = ore 12, orario) ── */

const VB = 1000;
const CC = 500;

const OUTER = { r: 430, band: 42, accent: "#A63E1B", hot: "#E95D2C", baseOpacity: 0.5 };
const MID = { r: 312, band: 36, accent: "#E95D2C", hot: "#E95D2C", baseOpacity: 0.62 };

/* Profondità dei tre piani lungo l'asse Z (tunnel verso il nucleo) */
const Z_OUTER = -28;
const Z_MID = -118;
const Z_CORE = -198;
const TRAVEL = 330;

const rnd = (n: number) => Number(n.toFixed(2));

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: rnd(CC + r * Math.cos(rad)), y: rnd(CC + r * Math.sin(rad)) };
}

function arcPath(r: number, startDeg: number, endDeg: number) {
  const norm = ((((endDeg - startDeg) % 360) + 360) % 360);
  const s = polar(r, startDeg);
  const e = polar(r, endDeg);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${norm > 180 ? 1 : 0} 1 ${e.x} ${e.y}`;
}

interface OrbitalSector {
  id: string;
  label: string;
  icon: LucideIcon;
  desc: string;
  badge?: string;
  badgeTone?: "attenzione" | "neutro";
  mid: number;
  start: number;
  end: number;
}

const OUTER_SECTORS: OrbitalSector[] = [
  { id: "riunioni", label: "Riunioni e Zoom", icon: Video, mid: 0, start: 316, end: 44, desc: "Agenda di oggi e pipeline registrazioni" },
  { id: "postazioni", label: "Postazioni", icon: MonitorDot, mid: 90, start: 46, end: 134, desc: "Aule e postazioni in tempo reale" },
  { id: "video", label: "Archivio Video", icon: Film, mid: 180, start: 136, end: 224, badge: "14", badgeTone: "neutro", desc: "2.531 video sul NAS · trascrizioni AI" },
  { id: "crm", label: "CRM", icon: Users, mid: 270, start: 226, end: 314, desc: "Contatti, eventi e fatturazione SDI" },
];

const MID_SECTORS: OrbitalSector[] = [
  { id: "finanza", label: "Finanza", icon: Wallet, mid: 30, start: -28, end: 88, desc: "Saldo, uscite certe e margine libero" },
  { id: "scadenze", label: "Scadenze", icon: CalendarClock, mid: 150, start: 92, end: 208, badge: "6", badgeTone: "attenzione", desc: "Cosa, perché e cosa fare" },
  { id: "impostazioni", label: "Impostazioni", icon: Settings, mid: 270, start: 212, end: 328, desc: "Assistente, notifiche e sicurezza" },
];

/* Percorsi precalcolati a livello di modulo: stringhe identiche tra
   server e client (evita mismatch di hydration sul floating point). */
const OUTER_PATHS = OUTER_SECTORS.map((s) => arcPath(OUTER.r, s.start, s.end));
const MID_PATHS = MID_SECTORS.map((s) => arcPath(MID.r, s.start, s.end));

/* Tacche decorative su un anello (come il core, centro 500×500) */
function Ticks({ count, radius, color, opacity }: { count: number; radius: number; color: string; opacity: number }) {
  const r = (n: number) => Number(n.toFixed(2));
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const long = i % 6 === 0;
        const r1 = radius;
        const r2 = radius + (long ? 9 : 5);
        return (
          <line
            key={i}
            x1={r(CC + Math.cos(a) * r1)}
            y1={r(CC + Math.sin(a) * r1)}
            x2={r(CC + Math.cos(a) * r2)}
            y2={r(CC + Math.sin(a) * r2)}
            stroke={color}
            strokeWidth={long ? 1.6 : 0.8}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

/* ── Etichetta-settore accessibile (button HTML in coordinate polari) ─ */

function SectorChip({
  sector,
  pos,
  active,
  hovered,
  onHover,
  onNavigate,
}: {
  sector: OrbitalSector;
  pos: { x: number; y: number };
  active: boolean;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onNavigate: (id: string) => void;
}) {
  const Icon = sector.icon;
  return (
    <div
      className="pointer-events-auto absolute z-10"
      style={{ left: `${pos.x / 10}%`, top: `${pos.y / 10}%`, transform: "translate(-50%, -50%)" }}
    >
      <motion.button
        type="button"
        onClick={() => onNavigate(sector.id)}
        onMouseEnter={() => onHover(sector.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(sector.id)}
        onBlur={() => onHover(null)}
        aria-label={`${sector.label}. ${sector.desc}.`}
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10.5px] font-medium backdrop-blur-sm outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#B0CEE2] sm:px-3 sm:py-1.5 sm:text-[11.5px]",
          active
            ? "border-[#E95D2C]/80 bg-[color-mix(in_oklab,var(--jv-orange)_18%,#1A2730)] text-[#E95D2C]"
            : hovered
              ? "border-[#B0CEE2]/70 bg-[color-mix(in_oklab,var(--jv-ice)_14%,#1A2730)] text-[#B0CEE2]"
              : "border-[var(--jv-border-strong)] bg-[color-mix(in_oklab,#1A2730_78%,transparent)] text-[var(--jv-text-dim)] hover:text-[#B0CEE2]",
        )}
        animate={{ scale: hovered ? 1.08 : 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 20 }}
      >
        <Icon className="h-3 w-3 shrink-0" aria-hidden />
        <span>{sector.label}</span>
        {sector.badge && (
          <span
            className={cn(
              "jv-num rounded-full px-1.5 py-px text-[9.5px] leading-4",
              sector.badgeTone === "attenzione"
                ? "bg-[var(--jv-orange-soft)] text-[#E95D2C]"
                : "bg-[color-mix(in_oklab,var(--jv-steel)_40%,transparent)] text-[var(--jv-text-dim)]",
            )}
          >
            {sector.badge}
          </span>
        )}
      </motion.button>
    </div>
  );
}

/* ── Piano di un anello: traccia + settori + decorazioni + etichette ─── */

interface LayerSpec {
  key: string;
  sectors: OrbitalSector[];
  paths: string[];
  chips: Array<{ x: number; y: number }>;
  geom: typeof OUTER;
  z: MotionValue<number>;
  opacity: MotionValue<number>;
  filter?: MotionValue<string>;
  entranceDelay: number;
}

function RingLayer({
  spec,
  active,
  hovered,
  onHover,
  onNavigate,
  reduce,
}: {
  spec: LayerSpec;
  active: string;
  hovered: string | null;
  onHover: (id: string | null) => void;
  onNavigate: (id: string) => void;
  reduce: boolean;
}) {
  const { geom } = spec;
  const spin = (duration: number) =>
    reduce ? {} : { duration, repeat: Infinity, ease: "linear" as const };

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ z: spec.z, opacity: spec.opacity, filter: spec.filter, transformStyle: "preserve-3d" }}
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={reduce ? false : { scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ delay: spec.entranceDelay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg viewBox={`0 0 ${VB} ${VB}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          {/* traccia di fondo dell'anello */}
          <circle cx={CC} cy={CC} r={geom.r} fill="none" stroke="#45586C" strokeOpacity="0.1" strokeWidth={geom.band} />

          {/* decorazione: anello tratteggiato in controlrotazione */}
          <motion.g style={{ originX: `${CC}px`, originY: `${CC}px` }} animate={{ rotate: -360 }} transition={spin(88)}>
            <circle
              cx={CC}
              cy={CC}
              r={geom.r + geom.band / 2 + 14}
              fill="none"
              stroke={geom.accent}
              strokeOpacity="0.22"
              strokeWidth="1.2"
              strokeDasharray="4 10"
            />
          </motion.g>
          <motion.g style={{ originX: `${CC}px`, originY: `${CC}px` }} animate={{ rotate: 360 }} transition={spin(120)}>
            <Ticks count={72} radius={geom.r - geom.band / 2 - 8} color="#B0CEE2" opacity={0.2} />
          </motion.g>

          {/* settori navigabili */}
          {spec.sectors.map((s, i) => {
            const isActive = active === s.id;
            const isHot = hovered === s.id || isActive;
            return (
              <path
                key={s.id}
                d={spec.paths[i]}
                fill="none"
                stroke={isActive ? geom.hot : geom.accent}
                strokeWidth={geom.band}
                strokeLinecap="butt"
                pointerEvents="stroke"
                className="jv-arc"
                onClick={() => onNavigate(s.id)}
                onMouseEnter={() => onHover(s.id)}
                onMouseLeave={() => onHover(null)}
                style={{
                  strokeOpacity: isActive ? 0.95 : isHot ? 0.8 : geom.baseOpacity,
                  filter: isHot ? `drop-shadow(0 0 14px ${geom.hot}66)` : undefined,
                }}
                aria-hidden
              />
            );
          })}
        </svg>

        {/* etichette dei settori (riconoscimento testuale, guida P0) */}
        {spec.sectors.map((s, i) => (
          <SectorChip
            key={s.id}
            sector={s}
            pos={spec.chips[i]}
            active={active === s.id}
            hovered={hovered === s.id}
            onHover={onHover}
            onNavigate={onNavigate}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

/* ── Scena completa ─────────────────────────────────────────────────── */

export interface OrbitalNavProps {
  active: string;
  onNavigate: (id: string) => void;
  entity: EntityId;
  listening: boolean;
  onToggleListening: () => void;
  today: Date | null;
}

export function OrbitalNav({ active, onNavigate, entity, listening, onToggleListening, today }: OrbitalNavProps) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  /* misure della scena: quadrato che riempie l'area centrale sfondando i bordi */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setBox({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const minDim = box.w && box.h ? Math.min(box.w, box.h) : 0;
  /* Su schermi stretti la scena resta interamente visibile (chip raggiungibili),
     su desktop sfonda oltre i bordi come nell'art direction. */
  const sceneSize = minDim
    ? minDim < 640
      ? Math.max(356, minDim * 0.88)
      : Math.max(470, minDim * 1.14)
    : 0;
  /* Su schermi stretti i chip dei due anelli si sfalsano di ±6° per non
     sovrapporsi dove le ore dei settori coincidono (es. ore 9: CRM/Impostazioni). */
  const compactChips = minDim > 0 && minDim < 640;
  const outerChips = OUTER_SECTORS.map((s) => polar(OUTER.r, s.mid + (compactChips ? 6 : 0)));
  const midChips = MID_SECTORS.map((s) => polar(MID.r, s.mid - (compactChips ? 6 : 0)));

  /* parallasse leggera col puntatore (solo mouse; mai con reduced motion) */
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotX = useSpring(useTransform(py, [-0.5, 0.5], [18, 7]), { stiffness: 55, damping: 16 });
  const rotY = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), { stiffness: 55, damping: 16 });

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  /* zoom di profondità: rotella (0–100%), limitato e smorzato */
  const depth = useMotionValue(0);
  const depthSpring = useSpring(depth, reduce ? { stiffness: 500, damping: 45 } : { stiffness: 60, damping: 17 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = Math.min(1, Math.max(0, depth.get() + e.deltaY * 0.0016));
      depth.set(next);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [depth]);

  const nudgeDepth = (dir: 1 | -1) => {
    depth.set(Math.min(1, Math.max(0, depth.get() + dir * 0.34)));
  };

  /* trasformazioni dei tre piani (la corsa rende il tuffo verso il nucleo) */
  const outerZ = useTransform(depthSpring, (d) => Z_OUTER + d * TRAVEL);
  const midZ = useTransform(depthSpring, (d) => Z_MID + d * TRAVEL);
  const coreZ = useTransform(depthSpring, (d) => Z_CORE + d * TRAVEL);
  const outerOp = useTransform(depthSpring, [0, 0.75, 1], [1, 0.4, 0.08]);
  const midOp = useTransform(depthSpring, [0, 1], [1, 0.45]);
  const coreOp = useTransform(depthSpring, [0, 1], [1, 0.72]);
  const outerBlurAmt = useTransform(depthSpring, [0, 1], [0, 5]);
  const outerBlur = useMotionTemplate`blur(${outerBlurAmt}px)`;

  const depthPct = useTransform(depthSpring, (d) => Math.round(d * 100));

  const dimmed = active !== "home";

  /* chip di riepilogo in fondo: scorciatoie verso i settori (elenco testuale) */
  const fin = FINANCE_BY_ENTITY[entity];
  const critiche = DEADLINES.filter((d) => d.level === "critica").length;
  const prossima = MEETINGS_TODAY.find((m) => m.state === "prossima") ?? MEETINGS_TODAY[0];
  const statChips: Array<{ id: string; label: string; value: string; hot?: boolean }> = [
    { id: "finanza", label: "Margine libero · 30 gg", value: fmtEURCompact(fin.margineLibero) },
    { id: "scadenze", label: "Scadenze attive", value: `${DEADLINES.length} · ${critiche} critica`, hot: critiche > 0 },
    { id: "riunioni", label: "Prossima riunione", value: `${prossima.time} · ${prossima.place}` },
    { id: "postazioni", label: "Postazioni oggi", value: `${OPERATIONS.postazioniAttive}/${OPERATIONS.postazioniTotali}` },
    { id: "video", label: "Pipeline video", value: `${VIDEO_PIPELINE.inCoda + VIDEO_PIPELINE.inElaborazione} in lavorazione` },
  ];

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label="Navigazione orbitale JARVIS: cerchi concentrici tridimensionali. Tab per passare ai settori, rotella per la profondità, click per entrare."
      className="absolute inset-0 overflow-hidden"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {/* fondale: reticolo + vignettatura */}
      <div className="jv-grid-bg pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{ background: "radial-gradient(ellipse 62% 58% at 50% 46%, transparent 40%, rgba(26,39,48,0.55) 100%)" }}
      />

      {/* scena 3D */}
      <div className="absolute inset-0" style={{ perspective: 1100 }}>
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d", willChange: "transform" }}
        >
          <motion.div
            className="relative"
            style={{ width: sceneSize || 1, height: sceneSize || 1, transformStyle: "preserve-3d" }}
            animate={
              dimmed
                ? { scale: 1.17, opacity: 0.12, filter: "blur(10px)" }
                : { scale: 1, opacity: 1, filter: "blur(0px)" }
            }
            transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <RingLayer
              spec={{
                key: "outer",
                sectors: OUTER_SECTORS,
                paths: OUTER_PATHS,
                chips: outerChips,
                geom: OUTER,
                z: outerZ,
                opacity: outerOp,
                filter: outerBlur,
                entranceDelay: 0.05,
              }}
              active={active}
              hovered={hovered}
              onHover={setHovered}
              onNavigate={onNavigate}
              reduce={!!reduce}
            />
            <RingLayer
              spec={{
                key: "mid",
                sectors: MID_SECTORS,
                paths: MID_PATHS,
                chips: midChips,
                geom: MID,
                z: midZ,
                opacity: midOp,
                entranceDelay: 0.16,
              }}
              active={active}
              hovered={hovered}
              onHover={setHovered}
              onNavigate={onNavigate}
              reduce={!!reduce}
            />

            {/* nucleo: posizione attuale + assistente vocale */}
            <motion.div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
              style={{ z: coreZ, opacity: coreOp }}
            >
              <motion.div
                className="pointer-events-auto flex flex-col items-center"
                initial={reduce ? false : { scale: 0.82, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.26, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              >
                <JarvisCore listening={listening} onToggle={onToggleListening} compact />
                <span
                  className={cn(
                    "jv-label mt-3 rounded-full border px-3 py-1 backdrop-blur-sm transition-colors duration-300",
                    dimmed
                      ? "border-[var(--jv-border)] bg-[color-mix(in_oklab,#1A2730_60%,transparent)] opacity-60"
                      : "border-[#B0CEE2]/40 bg-[color-mix(in_oklab,#1A2730_72%,transparent)] text-[#B0CEE2]",
                  )}
                >
                  {dimmed ? "Nucleo · torna con Esc" : "Nucleo · posizione attuale"}
                </span>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* ── HUD informativo (sopra la scena, non 3D) ─────────────────── */}

      {/* saluto + contesto, alto-sinistra */}
      <motion.div
        className="pointer-events-none absolute left-4 top-4 z-20 max-w-[210px] sm:max-w-none md:left-6 md:top-5"
        animate={{ opacity: dimmed ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-display text-[clamp(1.05rem,2vw,1.35rem)] font-bold leading-tight text-[#B0CEE2]">
          {today ? greeting(today) : "Buongiorno"}, Mario
        </p>
        <p className="jv-label mt-1 hidden sm:block">
          {today ? `${fmtWeekday(today)} ${fmtDate(today)} · ` : ""}
          Vista Titolare · 4 perimetri · 6 avvisi attivi
        </p>
      </motion.div>

      {/* profondità + guida, alto-destra */}
      <motion.div
        className="absolute right-4 top-4 z-20 flex flex-col items-end gap-2 md:right-6 md:top-5"
        animate={{ opacity: dimmed ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        style={{ pointerEvents: dimmed ? "none" : "auto" }}
      >
        <div className="flex items-center gap-2 rounded-lg border border-[var(--jv-border)] bg-[color-mix(in_oklab,#1A2730_72%,transparent)] px-2.5 py-1.5 backdrop-blur-sm">
          <span className="jv-label">Profondità</span>
          <span className="flex items-baseline gap-0.5">
            <motion.span className="jv-num text-[13px] font-semibold tabular-nums text-[#B0CEE2]">
              {depthPct}
            </motion.span>
            <span className="jv-num text-[10px] text-[var(--jv-text-faint)]">%</span>
          </span>
          <span className="mx-0.5 h-4 w-px bg-[var(--jv-border)]" aria-hidden />
          <button
            type="button"
            onClick={() => nudgeDepth(-1)}
            aria-label="Allontanati dal nucleo"
            className="rounded p-1 text-[var(--jv-text-dim)] outline-none transition-colors hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => nudgeDepth(1)}
            aria-label="Avvicinati al nucleo"
            className="rounded p-1 text-[var(--jv-text-dim)] outline-none transition-colors hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
        <p className="jv-label hidden !text-[9px] sm:block">
          Rotella · esplora la profondità — click su un settore · entra
        </p>
      </motion.div>

      {/* chip di riepilogo in basso: scorciatoie verso i settori */}
      <motion.div
        className="absolute inset-x-0 bottom-3 z-20 flex justify-center px-4"
        animate={{ opacity: dimmed ? 0 : 1, y: dimmed ? 10 : 0 }}
        transition={{ duration: 0.4 }}
        style={{ pointerEvents: dimmed ? "none" : "auto" }}
      >
        <div className="flex max-w-full items-stretch gap-2 overflow-x-auto py-1">
          {statChips.map((c) => (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => onNavigate(c.id)}
              whileHover={reduce ? undefined : { y: -2 }}
              className="flex shrink-0 flex-col items-start gap-0.5 rounded-lg border border-[var(--jv-border)] bg-[color-mix(in_oklab,#1A2730_74%,transparent)] px-3 py-2 text-left backdrop-blur-sm outline-none transition-colors duration-200 hover:border-[var(--jv-border-strong)] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
              aria-label={`${c.label}: ${c.value}. Apri la sezione.`}
            >
              <span className="jv-label flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: c.hot ? "#E95D2C" : "#B0CEE2" }}
                  aria-hidden
                />
                {c.label}
              </span>
              <span className="jv-num text-[12.5px] font-medium text-[#B0CEE2]">{c.value}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* cornice HUD con tacche d'angolo */}
      <div className="jv-corners pointer-events-none absolute inset-2 z-10 md:inset-3" aria-hidden />
    </div>
  );
}
