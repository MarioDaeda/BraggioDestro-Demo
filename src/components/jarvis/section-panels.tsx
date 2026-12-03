"use client";

import { motion } from "motion/react";
import { useState } from "react";
import {
  ArrowLeft,
  Banknote,
  CalendarClock,
  ChevronRight,
  Film,
  FolderKanban,
  Landmark,
  MonitorDot,
  MoveRight,
  Plus,
  Receipt,
  Repeat,
  Settings,
  StickyNote,
  TriangleAlert,
  Undo2,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";
import { FinanceWidget } from "./finance-widget";
import { DeadlinesWidget } from "./deadlines-widget";
import { VideoWidget } from "./video-widget";
import {
  NAV_TREE,
  CRM_CONTACTS,
  MEETINGS_TODAY,
  OPERATIONS,
  SDI_INVOICES,
  STATIONS,
  type EntityId,
  type StationState,
} from "@/lib/jarvis/data";
import { fmtEUR } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

/*
  Contenuti delle sezioni della navigazione orbitale.
  I widget Finanza / Scadenze / Archivio Video sono riusati dalla home;
  qui i pannelli dedicati a Riunioni, Postazioni, CRM e Impostazioni.
  Stessa disciplina della ricerca di usabilità: stati espliciti
  (icona + etichetta, mai solo colore), dati fittizi coerenti con l'SRS.
*/

/* ── Metadati delle sezioni (breadcrumb, icone, descrizioni) ─── */

export const SECTION_META: Record<string, { label: string; group: string; icon: LucideIcon; desc: string }> = {
  /* Sezioni principali (anello esterno dell'ellisse) */
  soldi: {
    label: "Soldi",
    group: "Nucleo",
    icon: Landmark,
    desc: "Quattro coordinate: liquidità, fisco, costi fissi e rimborsi.",
  },
  ufficio: {
    label: "Ufficio e collaboratori",
    group: "Nucleo",
    icon: Users,
    desc: "Postazioni, collaboratori e contatti dello studio in un'unica vista.",
  },
  riunioni: {
    label: "Riunioni",
    group: "Nucleo",
    icon: Video,
    desc: "Riunioni future, note di sala e archivio video con trascrizioni AI.",
  },
  progetti: {
    label: "Progetti",
    group: "Nucleo",
    icon: FolderKanban,
    desc: "I progetti attivi dello studio e il loro stato di avanzamento.",
  },
  /* Sottocategorie — Soldi */
  liquidita: {
    label: "Liquidità",
    group: "Soldi",
    icon: Banknote,
    desc: "Doppia cornice: saldo conto, uscite certe a 30 giorni e margine libero reale.",
  },
  fisco: {
    label: "Fisco",
    group: "Soldi",
    icon: Receipt,
    desc: "Adempimenti e versamenti: cosa, quando e in che stato si trova.",
  },
  "costi-fissi": {
    label: "Costi fissi",
    group: "Soldi",
    icon: Repeat,
    desc: "Gli impegni mensili ricorrenti dello studio, riga per riga.",
  },
  rimborsi: {
    label: "Rimborsi",
    group: "Soldi",
    icon: Undo2,
    desc: "Note spese dei collaboratori: presentate, approvate, rimborsate.",
  },
  /* Sottocategorie — Riunioni */
  "riunioni-future": {
    label: "Riunioni future",
    group: "Riunioni",
    icon: CalendarClock,
    desc: "Agenda del giorno con stati espliciti e conflitti evidenziati.",
  },
  "riunioni-note": {
    label: "Note sulle riunioni",
    group: "Riunioni",
    icon: StickyNote,
    desc: "Decisioni e azioni estratte dalle trascrizioni AI delle riunioni.",
  },
  "archivio-video": {
    label: "Archivio video",
    group: "Riunioni",
    icon: Film,
    desc: "Pipeline Faster-Whisper sul NAS: trascrizione, catalogazione AI, pubblicazione.",
  },
  /* Sottocategorie — Progetti */
  "monitor-braggio": {
    label: "Monitor Braggio 2.0",
    group: "Progetti",
    icon: MonitorDot,
    desc: "Progetto riservato: contenuti in arrivo negli sprint successivi.",
  },
};

/* ── Header di sezione (breadcrumb Nucleo ▸ Sezione + ritorno) ───────── */

export function SectionHeader({ id, onClose }: { id: string; onClose: () => void }) {
  const meta = SECTION_META[id];
  if (!meta) return null;
  const Icon = meta.icon;
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="jv-panel jv-corners flex shrink-0 flex-wrap items-center gap-3 px-4 py-3 md:px-5"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--jv-border-strong)] bg-[var(--jv-orange-soft)]">
        <Icon className="h-[18px] w-[18px] text-[#E95D2C]" aria-hidden />
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="jv-label flex items-center gap-1">
          Nucleo
          {meta.group !== "Nucleo" && (
            <>
              <ChevronRight className="h-3 w-3" aria-hidden />
              {meta.group}
            </>
          )}
        </p>
        <h1 className="font-display mt-0.5 text-[16px] font-bold text-[#B0CEE2]">{meta.label}</h1>
      </div>
      <p className="hidden max-w-[420px] text-[12px] leading-relaxed text-[var(--jv-text-dim)] lg:block">
        {meta.desc}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="flex items-center gap-2 rounded-lg border border-[var(--jv-border-strong)] px-3 py-2 text-[12.5px] font-semibold text-[var(--jv-text-dim)] outline-none transition-colors hover:border-[#B0CEE2]/50 hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Torna al nucleo
        <kbd className="jv-num rounded border border-[var(--jv-border)] bg-[var(--jv-inset)] px-1 py-0.5 text-[9.5px]">
          Esc
        </kbd>
      </button>
    </motion.header>
  );
}

/* ── Router dei contenuti per sezione ───────────────────────────────── */

export function SectionContent({
  id,
  entity,
  onNavigate,
}: {
  id: string;
  entity: EntityId;
  onNavigate?: (id: string) => void;
}) {
  let content: React.ReactNode = null;
  switch (id) {
    /* Sezioni principali: panoramica con le sottocategorie (voci indentate) */
    case "soldi":
    case "riunioni":
    case "progetti":
      content = <SectionOverview id={id} onNavigate={onNavigate} />;
      break;
    case "ufficio":
      content = <UfficioPanel />;
      break;
    /* Soldi */
    case "liquidita":
      content = <FinanceWidget entity={entity} />;
      break;
    case "fisco":
      content = <FiscoPanel />;
      break;
    case "costi-fissi":
      content = <FixedCostsPanel />;
      break;
    case "rimborsi":
      content = <ReimbursementsPanel />;
      break;
    /* Riunioni */
    case "riunioni-future":
      content = <MeetingsPanel />;
      break;
    case "riunioni-note":
      content = <MeetingNotesPanel />;
      break;
    case "archivio-video":
      content = <VideoWidget />;
      break;
    /* Progetti */
    case "monitor-braggio":
      content = <MonitorBraggioPanel />;
      break;
  }
  /* Ogni pannello occupa l'intera larghezza della griglia della scheda HUD. */
  return <div className="col-span-12">{content}</div>;
}

/* ── Panoramica di una sezione: card delle sottocategorie (indentate) ── */

const SUB_DESCS: Record<string, string> = {
  liquidita: "Saldo, uscite certe a 30 giorni e margine libero",
  fisco: "F24, ritenute e adempimenti del mese",
  "costi-fissi": "Impegni mensili ricorrenti dello studio",
  rimborsi: "Note spese presentate e rimborsate",
  "riunioni-future": "Agenda del giorno e conflitti",
  "riunioni-note": "Decisioni e azioni dalle trascrizioni",
  "archivio-video": "2.531 video · trascrizioni AI",
  "monitor-braggio": "In allestimento · sprint successivi",
};

const OVERVIEW_ICONS: Record<string, LucideIcon> = {
  liquidita: Banknote,
  fisco: Receipt,
  "costi-fissi": Repeat,
  rimborsi: Undo2,
  "riunioni-future": CalendarClock,
  "riunioni-note": StickyNote,
  "archivio-video": Film,
  "monitor-braggio": MonitorDot,
};

function SectionOverview({ id, onNavigate }: { id: string; onNavigate?: (id: string) => void }) {
  const section = NAV_TREE.find((s) => s.id === id);
  if (!section) return null;
  return (
    <section aria-label={`${section.label}: sottocategorie`} className="jv-panel jv-corners p-5">
      <h2 className="mb-4 flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
        Sottocategorie
        <span className="jv-label !tracking-normal">· seleziona per entrare</span>
      </h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {section.subs.map((sub, i) => {
          const Icon = OVERVIEW_ICONS[sub.id] ?? FolderKanban;
          return (
            <motion.li
              key={sub.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => onNavigate?.(sub.id)}
                className="group flex h-full w-full flex-col items-start gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-4 text-left outline-none transition-colors duration-200 hover:border-[#B0CEE2]/45 focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--jv-border-strong)] bg-[var(--jv-orange-soft)]">
                  <Icon className="h-4 w-4 text-[#E95D2C]" aria-hidden />
                </span>
                <span className="mt-1 text-[13.5px] font-semibold text-[#B0CEE2]">{sub.label}</span>
                <span className="jv-label">{SUB_DESCS[sub.id]}</span>
                {sub.badge && (
                  <span className={cn("jv-num mt-auto rounded-full px-2 py-0.5 text-[10.5px]", sub.badgeTone === "attenzione" ? "bg-[var(--jv-orange-soft)] text-[#E95D2C]" : "bg-[color-mix(in_oklab,var(--jv-steel)_35%,transparent)] text-[var(--jv-text-dim)]")}>
                    {sub.badge}
                  </span>
                )}
              </button>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

/* I widget Finanza / Scadenze / Video sono riusati dalla home (import in testa). */

/* ── Riunioni e Zoom: timeline della giornata + elenco esplicito ─────── */

const MEETING_STATE_META = {
  "in-corso": { label: "In corso", cls: "bg-[var(--jv-orange-soft)] text-[#E95D2C]", bar: "#E95D2C", dot: "bg-[#E95D2C]", pulse: true },
  prossima: { label: "Prossima", cls: "bg-[rgba(176,206,226,0.12)] text-[#B0CEE2]", bar: "#B0CEE2", dot: "bg-[#B0CEE2]", pulse: false },
  confermata: { label: "Confermata", cls: "bg-[rgba(69,88,108,0.22)] text-[var(--jv-text-dim)]", bar: "#45586C", dot: "bg-[#45586C]", pulse: false },
  "da-spostare": { label: "Da spostare", cls: "bg-[var(--jv-rust-soft)] text-[#E95D2C]", bar: "#A63E1B", dot: "bg-[#A63E1B]", pulse: false },
} as const;

const DURATION_MIN: Record<string, number> = { "60 min": 60, "90 min": 90, "45 min": 45 };
const DAY_START = 9 * 60;
const DAY_END = 18 * 60;
const DAY_SPAN = DAY_END - DAY_START;

function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function MeetingsPanel() {
  const inCorso = MEETINGS_TODAY.filter((m) => m.state === "in-corso").length;
  const daSpostare = MEETINGS_TODAY.filter((m) => m.state === "da-spostare").length;

  return (
    <section
      aria-label="Riunioni e Zoom: agenda di oggi"
      className="jv-panel jv-corners flex flex-col p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Video className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Agenda di oggi
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="jv-label rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1">
            {MEETINGS_TODAY.length} riunioni
          </span>
          {inCorso > 0 && (
            <span className="jv-label flex items-center gap-1.5 rounded-full border border-[#E95D2C]/50 bg-[var(--jv-orange-soft)] px-2.5 py-1 !text-[#E95D2C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E95D2C]" aria-hidden />
              {inCorso} in corso
            </span>
          )}
          {daSpostare > 0 && (
            <span className="jv-label flex items-center gap-1.5 rounded-full border border-[#E95D2C]/50 bg-[var(--jv-rust-soft)] px-2.5 py-1 !text-[#E95D2C]">
              <TriangleAlert className="h-3 w-3" aria-hidden />
              {daSpostare} da spostare
            </span>
          )}
        </div>
      </div>

      {/* Timeline 09:00 → 18:00 (posizione = dato, mai solo colore) */}
      <div className="mb-5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-3">
        <div className="relative h-[72px]">
          {/* linee orarie */}
          {[9, 12, 15, 18].map((h) => (
            <div
              key={h}
              className="absolute inset-y-0 flex flex-col items-center"
              style={{ left: `${((h * 60 - DAY_START) / DAY_SPAN) * 100}%` }}
              aria-hidden
            >
              <span className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="jv-num text-[9.5px] text-[var(--jv-text-faint)]">{String(h).padStart(2, "0")}:00</span>
              </span>
              <span className="w-px flex-1 bg-[color-mix(in_oklab,var(--jv-steel)_28%,transparent)]" />
            </div>
          ))}
          {/* blocchi riunioni */}
          {MEETINGS_TODAY.map((m, i) => {
            const meta = MEETING_STATE_META[m.state];
            const left = ((minutes(m.time) - DAY_START) / DAY_SPAN) * 100;
            const width = ((DURATION_MIN[m.duration] ?? 60) / DAY_SPAN) * 100;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scaleY: 0.6 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-3 h-9 rounded-md border"
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  borderColor: `${meta.bar}88`,
                  background: `color-mix(in oklab, ${meta.bar} 20%, transparent)`,
                }}
                title={`${m.time} · ${m.title} · ${meta.label}`}
              >
                <span className="jv-num absolute inset-x-1 top-1 truncate text-[10px] font-semibold text-[#B0CEE2]">
                  {m.time}
                </span>
                <span className="jv-label absolute inset-x-1 bottom-1 truncate !text-[8.5px]">{m.place}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* elenco esplicito */}
      <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {MEETINGS_TODAY.map((m, i) => {
          const meta = MEETING_STATE_META[m.state];
          return (
            <motion.li
              key={m.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.07, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:border-[var(--jv-border-strong)]"
            >
              <span className="jv-num w-[42px] shrink-0 text-[13px] font-semibold text-[#B0CEE2]">{m.time}</span>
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
                {m.state === "da-spostare" && <MoveRight className="h-3 w-3" aria-hidden />}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

/* ── Postazioni: anelli Bklit + mosaico delle 7 postazioni ───────────── */

const STATION_STATE_META: Record<StationState, { label: string; dot: string; cls: string; border: string }> = {
  occupata: { label: "Occupata", dot: "bg-[#E95D2C]", cls: "text-[#E95D2C]", border: "border-[#E95D2C]/45" },
  prenotata: { label: "Prenotata", dot: "bg-[#B0CEE2]", cls: "text-[#B0CEE2]", border: "border-[#B0CEE2]/30" },
  libera: { label: "Libera", dot: "bg-[#45586C]", cls: "text-[var(--jv-text-dim)]", border: "border-[var(--jv-border)]" },
};

const RING_LEGEND: Record<string, string> = {
  "Postazioni occupate": "Postazioni",
  "Occupazione settimana": "Occupazione sett.",
  "Tutor attivi": "Tutor attivi",
};

export function StationsPanel() {
  const [hovered, setHovered] = useState<number | null>(null);
  const hoverData = hovered !== null ? OPERATIONS.ring[hovered] : null;

  return (
    <section
      aria-label="Postazioni: occupazione in tempo reale"
      className="jv-panel jv-corners flex flex-col p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <MonitorDot className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Postazioni e aule
        </h2>
        <span className="jv-label">
          {OPERATIONS.tutorAttivi}/{OPERATIONS.tutorTotali} tutor attivi · {OPERATIONS.eventiMese} eventi mese
        </span>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-5 xl:grid-cols-[200px_minmax(0,1fr)]">
        {/* anelli Bklit */}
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
                    {RING_LEGEND[hoverData.label] ?? hoverData.label}
                  </span>
                </>
              ) : (
                <>
                  <span className="jv-num text-[22px] font-bold text-[#B0CEE2]">
                    {OPERATIONS.occupancySettimana}%
                  </span>
                  <span className="jv-label mt-1 max-w-[96px] text-center !text-[9px]">Occupazione sett.</span>
                </>
              )}
            </div>
          </div>
          <ul className="w-[176px] space-y-1">
            {OPERATIONS.ring.map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="flex items-center gap-1.5 text-[var(--jv-text-dim)]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.color }} aria-hidden />
                  {RING_LEGEND[r.label] ?? r.label}
                </span>
                <span className="jv-num text-[#B0CEE2]">
                  {r.value}/{r.maxValue}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* mosaico postazioni */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
          {STATIONS.map((st, i) => {
            const meta = STATION_STATE_META[st.state];
            return (
              <motion.div
                key={st.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "flex flex-col gap-1 rounded-lg border bg-[var(--jv-inset)] px-3 py-2.5",
                  meta.border,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[12.5px] font-semibold text-[#B0CEE2]">
                    <motion.span
                      className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
                      animate={st.state === "occupata" ? { opacity: [1, 0.4, 1] } : {}}
                      transition={{ duration: 1.8, repeat: Infinity }}
                      aria-hidden
                    />
                    {st.label}
                  </span>
                  <span className={cn("jv-label !text-[9px]", meta.cls)}>{meta.label}</span>
                </div>
                <p className="text-[11px] leading-snug text-[var(--jv-text-dim)]">{st.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── CRM: contatti chiave + fatture SDI recenti ──────────────────────── */

const SDI_STATUS = {
  accettata: { label: "Accettata", cls: "bg-[rgba(69,88,108,0.22)] text-[var(--jv-text-dim)]" },
  "in-invio": { label: "In invio SDI", cls: "bg-[var(--jv-orange-soft)] text-[#E95D2C]" },
  "da-registrare": { label: "Da registrare", cls: "bg-[var(--jv-rust-soft)] text-[#E95D2C]" },
} as const;

const ENTITY_DOT: Record<EntityId, string> = {
  TUTTI: "#B0CEE2",
  GENIO_SRL: "#B0CEE2",
  LBC_HOLDING: "#45586C",
  PIVA_TITOLARE: "#E95D2C",
  PRIVATO: "#A63E1B",
};

export function CrmPanel() {
  return (
    <section aria-label="CRM: contatti e fatturazione" className="jv-panel jv-corners flex flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Users className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Contatti e fatturazione
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-[var(--jv-border-strong)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] outline-none transition-colors hover:border-[#B0CEE2]/50 hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden /> Nuovo contatto
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-[var(--jv-border-strong)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] outline-none transition-colors hover:border-[#B0CEE2]/50 hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <Receipt className="h-3.5 w-3.5" aria-hidden /> Nuova fattura
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-5 xl:grid-cols-2">
        {/* contatti */}
        <div>
          <p className="jv-label mb-2">Contatti chiave · {CRM_CONTACTS.length}</p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            {CRM_CONTACTS.map((c, i) => (
              <motion.li
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:border-[var(--jv-border-strong)]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--jv-ice)_16%,transparent)] font-display text-[12px] font-bold text-[#B0CEE2]">
                  {c.name.split(" ").map((w) => w[0]).join("")}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[12.5px] font-medium text-[#B0CEE2]">{c.name}</span>
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: ENTITY_DOT[c.entity] }}
                      title={c.entity.replace("_", " ")}
                      aria-hidden
                    />
                  </span>
                  <span className="jv-label mt-0.5 block truncate">
                    {c.role} · {c.events}
                  </span>
                </span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* fatture SDI */}
        <div>
          <p className="jv-label mb-2">Fatture SDI recenti</p>
          <ul className="grid grid-cols-1 gap-2">
            {SDI_INVOICES.map((f, i) => {
              const st = SDI_STATUS[f.status];
              return (
                <motion.li
                  key={f.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:border-[var(--jv-border-strong)]"
                >
                  <span className="jv-num w-[92px] shrink-0 text-[11.5px] font-semibold text-[#B0CEE2]">{f.id}</span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-[12.5px] text-[#B0CEE2]">{f.subject}</span>
                    <span className="jv-label mt-0.5 block">emessa {f.issued}</span>
                  </span>
                  <span className="jv-num shrink-0 text-[13px] font-semibold text-[#B0CEE2]">{fmtEUR(f.amount)}</span>
                  <span className={cn("jv-label shrink-0 rounded-full px-2 py-1", st.cls)}>{st.label}</span>
                </motion.li>
              );
            })}
          </ul>
          <p className="jv-label mt-3 leading-relaxed">
            La fatturazione elettronica passa dal server 24/7 cliente · sincronizzazione SDI 08:41
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Impostazioni: preferenze, notifiche, sicurezza, sistema ─────────── */

function SettingRow({
  label,
  desc,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
      <span className="min-w-0 leading-tight">
        <span className="block text-[12.5px] font-medium text-[#B0CEE2]">{label}</span>
        <span className="jv-label mt-0.5 block leading-relaxed normal-case">{desc}</span>
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

export function SettingsPanel() {
  const [ascoltoContinuo, setAscoltoContinuo] = useState(false);
  const [notificheTelegram, setNotificheTelegram] = useState(true);
  const [emailMattina, setEmailMattina] = useState(false);
  const [promemoria, setPromemoria] = useState(true);

  return (
    <section aria-label="Impostazioni di sistema" className="jv-panel jv-corners flex flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Settings className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Impostazioni
        </h2>
        <span className="jv-label">Interfaccia italiana · fuso Europe/Roma · tema fisso</span>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Assistente */}
        <div className="flex flex-col gap-2">
          <p className="jv-label">Assistente vocale</p>
          <SettingRow
            label="Ascolto continuo"
            desc="Il nucleo resta in ascolto tra un comando e l'altro."
            checked={ascoltoContinuo}
            onChange={setAscoltoContinuo}
          />
          <SettingRow
            label="Conferma azioni critiche"
            desc="Sempre richiesta (contratto di esecuzione, SRS RF-5.6)."
            checked
            disabled
          />
          <SettingRow
            label="Risposte solo dai dati delle API"
            desc="Nessuna invenzione: ogni cifra cita la fonte (SRS RF-5.6.3)."
            checked
            disabled
          />
        </div>

        {/* Notifiche */}
        <div className="flex flex-col gap-2">
          <p className="jv-label">Notifiche</p>
          <SettingRow
            label="Telegram"
            desc="Avvisi di criticità e promemoria sul canale del Titolare."
            checked={notificheTelegram}
            onChange={setNotificheTelegram}
          />
          <SettingRow
            label="Riepilogo email 07:30"
            desc="Agenda e scadenze del giorno, prima di aprire il browser."
            checked={emailMattina}
            onChange={setEmailMattina}
          />
          <SettingRow
            label="Promemoria H−24"
            desc="Anticipa di 24 ore ogni scadenza con importo e azione."
            checked={promemoria}
            onChange={setPromemoria}
          />
        </div>

        {/* Sicurezza */}
        <div className="flex flex-col gap-2">
          <p className="jv-label">Sicurezza</p>
          <SettingRow
            label="Registrazione accessi"
            desc="Ogni accesso e azione critica viene registrata."
            checked
            disabled
          />
          <SettingRow
            label="Solo rete locale"
            desc="I servizi restano sulla rete del cliente: nessuna porta aperta."
            checked
            disabled
          />
          <div className="rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
            <p className="jv-label leading-relaxed normal-case">
              Dati su hardware cliente · backup giornaliero 03:00 · autenticazione a due fattori attiva per il ruolo Owner.
            </p>
          </div>
        </div>

        {/* Sistema */}
        <div className="flex flex-col gap-2">
          <p className="jv-label">Sistema</p>
          {[
            { k: "Server 24/7", v: "online" },
            { k: "NAS archivio video", v: "3,84 / 8 TB usati" },
            { k: "GPU trascrizioni", v: "libera 62%" },
            { k: "SDI fatture", v: "sincronizzato 08:41" },
            { k: "Backup", v: "completato 03:00" },
          ].map((row) => (
            <div
              key={row.k}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5"
            >
              <span className="text-[12.5px] font-medium text-[#B0CEE2]">{row.k}</span>
              <span className="jv-num flex items-center gap-1.5 text-[12px] text-[var(--jv-text-dim)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B0CEE2]" aria-hidden />
                {row.v}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Ufficio e collaboratori: postazioni + CRM affiancati ───────────── */

function UfficioPanel() {
  return (
    <div className="flex flex-col gap-4">
      <StationsPanel />
      <CrmPanel />
    </div>
  );
}

/* ── Soldi · Fisco: adempimenti e versamenti ────────────────────────── */

const FISCO_ROWS = [
  { name: "F24 · IVA 4° trimestre", due: "16/12/2026", amount: 4180.0, state: "da-pagare" },
  { name: "Ritenute dipendenti · novembre", due: "16/12/2026", amount: 1120.0, state: "da-pagare" },
  { name: "INPS contributi · novembre", due: "20/12/2026", amount: 890.0, state: "da-pagare" },
  { name: "Acconto IRPEF 2026", due: "30/05/2026", amount: 2760.0, state: "pagato" },
  { name: "Nota spese Genio · novembre", due: "05/12/2026", amount: 0, state: "inviata" },
] as const;

const FISCO_STATE = {
  "da-pagare": { label: "Da pagare", cls: "bg-[var(--jv-orange-soft)] text-[#E95D2C]" },
  pagato: { label: "Pagato", cls: "bg-[color-mix(in_oklab,var(--jv-steel)_30%,transparent)] text-[var(--jv-text-dim)]" },
  inviata: { label: "Inviata", cls: "bg-[rgba(176,206,226,0.12)] text-[#B0CEE2]" },
} as const;

function FiscoPanel() {
  const daPagare = FISCO_ROWS.filter((r) => r.state === "da-pagare").reduce((s, r) => s + r.amount, 0);
  return (
    <section aria-label="Fisco: adempimenti e versamenti" className="jv-panel jv-corners flex flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Receipt className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Adempimenti del periodo
        </h2>
        <span className="jv-label rounded-full border border-[#E95D2C]/50 bg-[var(--jv-orange-soft)] px-2.5 py-1 !text-[#E95D2C]">
          Da pagare: <span className="jv-num font-semibold">{fmtEUR(daPagare)}</span>
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {FISCO_ROWS.map((r, i) => {
          const st = FISCO_STATE[r.state];
          return (
            <motion.li
              key={r.name}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 + i * 0.07, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:border-[var(--jv-border-strong)]"
            >
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12.5px] font-medium text-[#B0CEE2]">{r.name}</span>
                <span className="jv-label mt-0.5 block">scadenza {r.due}</span>
              </span>
              <span className="jv-num shrink-0 text-[13px] font-semibold text-[#B0CEE2]">
                {r.amount > 0 ? fmtEUR(r.amount) : "—"}
              </span>
              <span className={cn("jv-label shrink-0 rounded-full px-2 py-1", st.cls)}>{st.label}</span>
            </motion.li>
          );
        })}
      </ul>
      <p className="jv-label mt-3 leading-relaxed">
        Promemoria H−24 via Telegram prima di ogni scadenza · gli importi citano sempre la fonte (SRS RF-5.6.3).
      </p>
    </section>
  );
}

/* ── Soldi · Costi fissi: impegni mensili ricorrenti ────────────────── */

const FIXED_COSTS = [
  { name: "Collaboratori tutor", amount: 6800, note: "6 collaboratori · contratti mensili" },
  { name: "Affitto aule e sede", amount: 1200, note: "contratto fino a 12/2027" },
  { name: "Canoni software", amount: 340, note: "Genio, Zoom, Adobe CC, dominio" },
  { name: "Utenze e connettività", amount: 210, note: "fibra simmetrica 1 Gbps" },
] as const;

function FixedCostsPanel() {
  const total = FIXED_COSTS.reduce((s, r) => s + r.amount, 0);
  const max = Math.max(...FIXED_COSTS.map((r) => r.amount));
  return (
    <section aria-label="Costi fissi mensili" className="jv-panel jv-corners flex flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Repeat className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Impegni mensili
        </h2>
        <span className="jv-label rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1">
          Totale mese: <span className="jv-num font-semibold text-[#B0CEE2]">{fmtEUR(total)}</span>
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {FIXED_COSTS.map((r, i) => (
          <motion.li
            key={r.name}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12 + i * 0.07, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5"
          >
            <div className="flex items-center gap-3">
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12.5px] font-medium text-[#B0CEE2]">{r.name}</span>
                <span className="jv-label mt-0.5 block">{r.note}</span>
              </span>
              <span className="jv-num shrink-0 text-[13px] font-semibold text-[#B0CEE2]">{fmtEUR(r.amount)}</span>
            </div>
            {/* barra proporzionale: la lunghezza è il dato */}
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--jv-steel)_25%,transparent)]">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "#E95D2C" }}
                initial={{ width: 0 }}
                animate={{ width: `${(r.amount / max) * 100}%` }}
                transition={{ delay: 0.25 + i * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/* ── Soldi · Rimborsi: note spese dei collaboratori ─────────────────── */

const REIMBURSEMENTS = [
  { who: "Luca Bianchi", what: "Trasferta corso · Bergamo", amount: 86.4, date: "28/11/2026", state: "rimborsato" },
  { who: "Maria Ricci", what: "Carburante · novembre", amount: 124.0, date: "01/12/2026", state: "in-attesa" },
  { who: "Maria Ricci", what: "Materiale didattico", amount: 58.9, date: "02/12/2026", state: "in-attesa" },
  { who: "Piero Conti", what: "Cena team QBR", amount: 74.5, date: "25/11/2026", state: "rimborsato" },
] as const;

const REIMB_STATE = {
  rimborsato: { label: "Rimborsato", cls: "bg-[color-mix(in_oklab,var(--jv-steel)_30%,transparent)] text-[var(--jv-text-dim)]" },
  "in-attesa": { label: "In attesa", cls: "bg-[rgba(176,206,226,0.12)] text-[#B0CEE2]" },
} as const;

function ReimbursementsPanel() {
  const inAttesa = REIMBURSEMENTS.filter((r) => r.state === "in-attesa").reduce((s, r) => s + r.amount, 0);
  return (
    <section aria-label="Rimborsi: note spese" className="jv-panel jv-corners flex flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <Undo2 className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Note spese
        </h2>
        <span className="jv-label rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1">
          In attesa: <span className="jv-num font-semibold text-[#B0CEE2]">{fmtEUR(inAttesa)}</span>
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {REIMBURSEMENTS.map((r, i) => {
          const st = REIMB_STATE[r.state];
          return (
            <motion.li
              key={`${r.who}-${r.what}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 + i * 0.07, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:border-[var(--jv-border-strong)]"
            >
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12.5px] font-medium text-[#B0CEE2]">{r.what}</span>
                <span className="jv-label mt-0.5 block">
                  {r.who} · presentata il {r.date}
                </span>
              </span>
              <span className="jv-num shrink-0 text-[13px] font-semibold text-[#B0CEE2]">{fmtEUR(r.amount)}</span>
              <span className={cn("jv-label shrink-0 rounded-full px-2 py-1", st.cls)}>{st.label}</span>
            </motion.li>
          );
        })}
      </ul>
      <p className="jv-label mt-3 leading-relaxed">
        Le note spese arrivano da Telegram (foto + importo) e restano in attesa di conferma esplicita del Titolare.
      </p>
    </section>
  );
}

/* ── Riunioni · Note: decisioni e azioni dalle trascrizioni ─────────── */

const MEETING_NOTES = [
  {
    meeting: "QBR LBC · novembre",
    date: "03/12/2026",
    decisions: "Ridurre il lead time delle trascrizioni sotto le 48 ore.",
    actions: "Kanban dedicato sulla pipeline video · owner: JARVIS monitor",
  },
  {
    meeting: "Staff mensile",
    date: "28/11/2026",
    decisions: "Nuova tutor di matematica dal 12 gennaio.",
    actions: "Aggiornare il pannello Genio e le aule di sabato",
  },
  {
    meeting: "Kickoff Monitor Braggio 2.0",
    date: "21/11/2026",
    decisions: "Ridisegno della dashboard di monitoraggio.",
    actions: "API pronte · UI in pianificazione",
  },
];

function MeetingNotesPanel() {
  return (
    <section aria-label="Note sulle riunioni" className="jv-panel jv-corners flex flex-col p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--jv-text-dim)]">
          <StickyNote className="h-4 w-4 text-[#E95D2C]" aria-hidden />
          Decisioni e azioni
        </h2>
        <span className="jv-label rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1">
          estratte dalle trascrizioni AI
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {MEETING_NOTES.map((n, i) => (
          <motion.li
            key={n.meeting}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-2 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-semibold text-[#B0CEE2]">{n.meeting}</span>
              <span className="jv-label shrink-0">{n.date}</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]">
              <span className="font-semibold text-[#B0CEE2]">Decisione · </span>
              {n.decisions}
            </p>
            <p className="text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]">
              <span className="font-semibold text-[#E95D2C]">Azione · </span>
              {n.actions}
            </p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/* ── Progetti · Monitor Braggio 2.0: sezione riservata (vuota) ──────── */

function MonitorBraggioPanel() {
  return (
    <section aria-label="Monitor Braggio 2.0: in allestimento" className="jv-panel jv-corners flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
      <motion.span
        className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--jv-border-strong)] bg-[var(--jv-orange-soft)]"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <MonitorDot className="h-7 w-7 text-[#E95D2C]" aria-hidden />
      </motion.span>
      <h2 className="font-display mt-4 text-[15px] font-bold text-[#B0CEE2]">Monitor Braggio 2.0</h2>
      <p className="mt-2 max-w-[460px] text-[13px] leading-relaxed text-[var(--jv-text-dim)]">
        Sezione riservata: contenuti, metriche e milestone verranno allestiti negli
        sprint successivi. La struttura di navigazione è già cablata.
      </p>
      <span className="jv-label mt-4 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1">
        In allestimento
      </span>
    </section>
  );
}
