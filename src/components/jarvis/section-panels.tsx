"use client";

import { motion } from "motion/react";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  ChevronRight,
  Film,
  Landmark,
  MonitorDot,
  MoveRight,
  Plus,
  Receipt,
  Settings,
  TriangleAlert,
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

/* ── Metadati delle sezioni (breadcrumb, icone, descrizioni) ─────────── */

export const SECTION_META: Record<string, { label: string; group: string; icon: LucideIcon; desc: string }> = {
  finanza: {
    label: "Finanza",
    group: "Panoramica",
    icon: Landmark,
    desc: "Doppia cornice: saldo conto, uscite certe a 30 giorni e margine libero reale.",
  },
  scadenze: {
    label: "Scadenze",
    group: "Panoramica",
    icon: CalendarClock,
    desc: "Ogni scadenza risponde a cosa è, perché conta e cosa fare adesso.",
  },
  impostazioni: {
    label: "Impostazioni",
    group: "Sistema",
    icon: Settings,
    desc: "Assistente vocale, notifiche, sicurezza e stato dell'infrastruttura cliente.",
  },
  riunioni: {
    label: "Riunioni e Zoom",
    group: "Operativo",
    icon: Video,
    desc: "Agenda del giorno con stati espliciti e conflitti evidenziati.",
  },
  postazioni: {
    label: "Postazioni",
    group: "Operativo",
    icon: MonitorDot,
    desc: "Occupazione in tempo reale di postazioni e aule dello studio.",
  },
  video: {
    label: "Archivio Video",
    group: "Operativo",
    icon: Film,
    desc: "Pipeline Faster-Whisper sul NAS: trascrizione, catalogazione AI, pubblicazione.",
  },
  crm: {
    label: "CRM",
    group: "Operativo",
    icon: Users,
    desc: "Contatti chiave, eventi e fatture SDI recenti in un'unica vista.",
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
          <ChevronRight className="h-3 w-3" aria-hidden />
          {meta.group}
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

export function SectionContent({ id, entity }: { id: string; entity: EntityId }) {
  let content: React.ReactNode = null;
  switch (id) {
    case "finanza":
      content = <FinanceWidget entity={entity} />;
      break;
    case "scadenze":
      content = <DeadlinesWidget />;
      break;
    case "video":
      content = <VideoWidget />;
      break;
    case "riunioni":
      content = <MeetingsPanel />;
      break;
    case "postazioni":
      content = <StationsPanel />;
      break;
    case "crm":
      content = <CrmPanel />;
      break;
    case "impostazioni":
      content = <SettingsPanel />;
      break;
  }
  /* Ogni pannello occupa l'intera larghezza della griglia della scheda HUD. */
  return <div className="col-span-12">{content}</div>;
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
