"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  CalendarClock,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Info,
  OctagonAlert,
  Wrench,
} from "lucide-react";
import { DEADLINES, type Deadline, type UrgencyLevel } from "@/lib/jarvis/data";
import { fmtEUR, romeToday } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

/*
  Scadenze: urgenza codificata su tre canali (icona + etichetta + colore,
  guida WCAG 2.2 della ricerca), e dettaglio a tre stadi espandibile
  "Cosa è successo / Perché / Cosa fare" (guida P1).
*/

const LEVEL_META: Record<
  UrgencyLevel,
  { label: string; color: string; soft: string; icon: React.ComponentType<{ className?: string }> }
> = {
  critica: { label: "Critica", color: "#E95D2C", soft: "var(--jv-orange-soft)", icon: OctagonAlert },
  attenzione: { label: "Attenzione", color: "#B0CEE2", soft: "rgba(176,206,226,0.12)", icon: CircleAlert },
  pianificata: { label: "Pianificata", color: "#45586C", soft: "rgba(69,88,108,0.22)", icon: CircleCheck },
};

/* Giorni residui ricalcolati dal fuso Roma rispetto alla data odierna reale. */
function daysLeftFrom(due: string): number | null {
  const [dd, mm, yyyy] = due.split("/").map(Number);
  if (!dd || !mm || !yyyy) return null;
  const dueDate = new Date(yyyy, mm - 1, dd);
  const todayMid = romeToday();
  return Math.round((dueDate.getTime() - todayMid.getTime()) / 86_400_000);
}

function daysLabel(d: Deadline): string {
  const n = daysLeftFrom(d.due) ?? d.daysLeft;
  if (n < 0) return `scaduto da ${Math.abs(n)} gg`;
  if (n === 0) return "oggi";
  if (n === 1) return "domani";
  return `tra ${n} giorni`;
}

function DeadlineRow({ d, index }: { d: Deadline; index: number }) {
  const [open, setOpen] = useState(false);
  const meta = LEVEL_META[d.level];
  const Icon = meta.icon;

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.18 + index * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "overflow-hidden rounded-lg border transition-colors",
        open
          ? "border-[var(--jv-border-strong)] bg-[var(--jv-panel-2)]"
          : "border-[var(--jv-border)] bg-[var(--jv-inset)] hover:border-[var(--jv-border-strong)]",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B0CEE2]/70"
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
          style={{ background: meta.soft, color: meta.color }}
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[13px] font-medium text-[#B0CEE2]">{d.title}</span>
            <span
              className="hidden shrink-0 rounded-full px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide md:inline"
              style={{ background: meta.soft, color: meta.color }}
            >
              {meta.label}
            </span>
          </span>
          <span className="jv-label mt-0.5 flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-[#45586C]" aria-hidden />
            {d.entityShort} · {d.due} · {daysLabel(d)}
          </span>
        </span>
        <span className="jv-num shrink-0 text-[13px] text-[#B0CEE2]">{fmtEUR(d.amount)}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="shrink-0 text-[var(--jv-text-faint)]"
          aria-hidden
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="space-y-2.5 border-t border-[var(--jv-border)] px-3 pb-3 pt-3">
              {[
                { icon: Info, title: "Cosa è successo", text: d.what, color: "#B0CEE2" },
                { icon: CircleHelp, title: "Perché", text: d.why, color: "#B0CEE2" },
                { icon: Wrench, title: "Cosa fare", text: d.action, color: "#E95D2C" },
              ].map((stage) => (
                <div key={stage.title} className="flex gap-2.5">
                  <stage.icon
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    style={{ color: stage.color }}
                    aria-hidden
                  />
                  <p className="text-[12.5px] leading-relaxed">
                    <span className="jv-label mr-1.5" style={{ color: stage.color }}>
                      {stage.title}
                    </span>
                    <span className="text-[var(--jv-text-dim)]">{stage.text}</span>
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export function DeadlinesWidget() {
  const counts = {
    critica: DEADLINES.filter((d) => d.level === "critica").length,
    attenzione: DEADLINES.filter((d) => d.level === "attenzione").length,
    pianificata: DEADLINES.filter((d) => d.level === "pianificata").length,
  };

  return (
    <section
      aria-label="Scadenze dei prossimi 30 giorni"
      className="jv-panel jv-corners flex flex-col p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <CalendarClock className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Scadenze · 30 giorni
        </h2>
        <div className="flex items-center gap-1.5">
          {(["critica", "attenzione", "pianificata"] as UrgencyLevel[]).map((lv) => {
            const meta = LEVEL_META[lv];
            return (
              <span
                key={lv}
                className="flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-semibold"
                style={{ background: meta.soft, color: meta.color }}
              >
                <meta.icon className="h-3 w-3" aria-hidden />
                {counts[lv]} {meta.label}
              </span>
            );
          })}
        </div>
      </div>

      <ul className="flex-1 space-y-2">
        {DEADLINES.map((d, i) => (
          <DeadlineRow key={d.id} d={d} index={i} />
        ))}
      </ul>
    </section>
  );
}
