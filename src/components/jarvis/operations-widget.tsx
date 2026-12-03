"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Video, MoveRight, TriangleAlert } from "lucide-react";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";
import { MEETINGS_TODAY, OPERATIONS } from "@/lib/jarvis/data";
import { fmtPct } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

/*
  Operatività: anelli multipli Bklit per postazioni/occupazione/tutor + elenco
  riunioni di oggi con stato esplicito (icona + etichetta, mai solo colore).
*/

const STATE_META = {
  "in-corso": { label: "In corso", cls: "bg-[var(--jv-orange-soft)] text-[#E95D2C]", dot: "bg-[#E95D2C]", pulse: true },
  prossima: { label: "Prossima", cls: "bg-[rgba(176,206,226,0.12)] text-[#B0CEE2]", dot: "bg-[#B0CEE2]", pulse: false },
  confermata: { label: "Confermata", cls: "bg-[rgba(69,88,108,0.22)] text-[var(--jv-text-dim)]", dot: "bg-[#45586C]", pulse: false },
  "da-spostare": { label: "Da spostare", cls: "bg-[var(--jv-rust-soft)] text-[#E95D2C]", dot: "bg-[#A63E1B]", pulse: false },
} as const;

const LEGEND_LABELS: Record<string, string> = {
  "Postazioni occupate": "Postazioni",
  "Occupazione settimana": "Occupazione sett.",
  "Tutor attivi": "Tutor attivi",
};

export function OperationsWidget() {
  const [hovered, setHovered] = useState<number | null>(null);
  const hoverData = hovered !== null ? OPERATIONS.ring[hovered] : null;

  return (
    <section
      aria-label="Operatività: postazioni, tutor e riunioni di oggi"
      className="jv-panel jv-corners flex flex-col p-5 @container"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Video className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Operatività · oggi
        </h2>
        <span className="jv-label hidden text-right @min-[520px]:inline">
          {OPERATIONS.riunioniOggi} riunioni · {OPERATIONS.eventiMese} eventi mese
        </span>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 @min-[560px]:grid-cols-[auto_minmax(0,1fr)] @min-[560px]:gap-5">
        {/* Anelli Bklit con centro custom sincronizzato all'hover */}
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="relative" style={{ width: 176, height: 176 }}>
            <RingChart
              data={OPERATIONS.ring}
              size={176}
              strokeWidth={11}
              ringGap={5}
              baseInnerRadius={46}
              onHoverChange={setHovered}
            >
              {OPERATIONS.ring.map((r, i) => (
                <Ring key={r.label} index={i} />
              ))}
            </RingChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-tight">
              {hoverData ? (
                <>
                  <span className="jv-num text-[22px] font-bold text-[#B0CEE2]">
                    {hoverData.value}
                    <span className="text-[13px] text-[var(--jv-text-faint)]"> / {hoverData.maxValue}</span>
                  </span>
                  <span className="jv-label mt-1 max-w-[96px] text-center !text-[9px]">
                    {LEGEND_LABELS[hoverData.label] ?? hoverData.label}
                  </span>
                </>
              ) : (
                <>
                  <span className="jv-num text-[22px] font-bold text-[#B0CEE2]">
                    {fmtPct(OPERATIONS.occupancySettimana)}
                  </span>
                  <span className="jv-label mt-1 max-w-[96px] text-center !text-[9px]">
                    Occupazione sett.
                  </span>
                </>
              )}
            </div>
          </div>
          {/* Legenda esplicita (riconoscimento, non solo colore) */}
          <ul className="w-[176px] space-y-1">
            {OPERATIONS.ring.map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="flex items-center gap-1.5 text-[var(--jv-text-dim)]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.color }} aria-hidden />
                  {LEGEND_LABELS[r.label] ?? r.label}
                </span>
                <span className="jv-num text-[#B0CEE2]">
                  {r.value}/{r.maxValue}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Riunioni di oggi */}
        <ul className="flex flex-col justify-between gap-2">
          {MEETINGS_TODAY.map((m, i) => {
            const meta = STATE_META[m.state];
            return (
              <motion.li
                key={m.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.09, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2 transition-colors hover:border-[var(--jv-border-strong)]"
              >
                <span className="jv-num w-[42px] shrink-0 text-[13px] font-semibold text-[#B0CEE2]">
                  {m.time}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[12.5px] font-medium text-[#B0CEE2]">{m.title}</span>
                    {m.state === "da-spostare" && (
                      <TriangleAlert className="h-3 w-3 shrink-0 text-[#E95D2C]" aria-label="Conflitto da risolvere" />
                    )}
                  </span>
                  <span className="jv-label mt-0.5 truncate">
                    {m.tutor} · {m.place} · {m.duration}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10.5px] font-semibold",
                    meta.cls,
                  )}
                >
                  <motion.span
                    className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
                    animate={meta.pulse ? { opacity: [1, 0.35, 1], scale: [1, 1.3, 1] } : {}}
                    transition={{ duration: 1.6, repeat: Infinity }}
                    aria-hidden
                  />
                  {meta.label}
                  {m.state === "da-spostare" && (
                    <MoveRight className="h-3 w-3" aria-hidden />
                  )}
                </span>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
