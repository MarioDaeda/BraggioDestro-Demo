"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Banknote,
  CalendarClock,
  Film,
  FolderKanban,
  Landmark,
  MonitorDot,
  MoveRight,
  Plus,
  Receipt,
  Repeat,
  StickyNote,
  TriangleAlert,
  Undo2,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FinanceWidget } from "./finance-widget";
import { VideoArchive } from "./video-archive";
import { TrasferteKmPanel } from "./trasferte-km-panel";
import { listItemMotion } from "./motion-primitives";
import {
  NAV_TREE,
  CRM_CONTACTS,
  TAG_OF_ENTITY,
  MEETINGS_TODAY,
  PERIMETER_TAGS,
  STATIONS,
  financeFrameForTags,
  type TagId,
  type StationState,
} from "@/lib/jarvis/data";
import { fmtEUR } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

/*
  Contenuti delle sezioni della navigazione orbitale (ALPHA).
  Solo le azioni fondamentali: nessun dettaglio di sistema, nessuna
  sezione oltre l'albero richiesto. Ogni elemento porta i TAG dei
  perimetri (LBC, Genio, P.IVA, Privato) e reagisce al filtro tag:
  la vista di default è la visione d'insieme di tutti i tag attivi.
*/

/* ── Metadati delle sezioni (breadcrumb, icone, descrizioni) ─── */

export const SECTION_META: Record<string, { label: string; group: string; icon: LucideIcon; desc: string }> = {
  /* Sezioni principali (anello esterno dell'ellisse) */
  soldi: {
    label: "Soldi",
    group: "Nucleo",
    icon: Landmark,
    desc: "Liquidità, fisco, costi fissi e rimborsi.",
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
    desc: "Guarda le registrazioni, leggi le trascrizioni e commenta taggando i colleghi. Lo stato della pipeline sul NAS è nella scheda Pipeline.",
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
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex shrink-0 flex-wrap items-start gap-x-6 gap-y-2 px-1"
    >
      <div className="min-w-0 flex-1">
        {meta.group !== "Nucleo" && (
          <p className="text-[12px] font-medium text-[var(--jv-text-faint)]">{meta.group}</p>
        )}
        <h1 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-[var(--jv-ink)]">
          {meta.label}
        </h1>
        <p className="mt-1 max-w-[58ch] text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]">{meta.desc}</p>
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-[12.5px] font-medium text-[var(--jv-text-dim)] hover:bg-[var(--jv-inset)] hover:text-[var(--jv-cobalt)]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Torna al nucleo
        <kbd className="jv-num rounded bg-[var(--jv-slate)] px-1.5 py-0.5 text-[10px] text-[var(--jv-text-dim)]">Esc</kbd>
      </Button>
    </motion.header>
  );
}

/* ── Router dei contenuti per sezione ───────────────────────────────── */

export function SectionContent({
  id,
  tags,
  onNavigate,
}: {
  id: string;
  tags: TagId[];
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
      content = <UfficioPanel tags={tags} />;
      break;
    /* Soldi */
    case "liquidita":
      content = <FinanceWidget frame={financeFrameForTags(tags)} />;
      break;
    case "fisco":
      content = <FiscoPanel tags={tags} />;
      break;
    case "costi-fissi":
      content = <FixedCostsPanel tags={tags} />;
      break;
    case "rimborsi":
      content = <ReimbursementsPanel tags={tags} />;
      break;
    /* Riunioni */
    case "riunioni-future":
      content = <MeetingsPanel tags={tags} />;
      break;
    case "riunioni-note":
      content = <MeetingNotesPanel tags={tags} />;
      break;
    case "archivio-video":
      content = <VideoArchive />;
      break;
    /* Progetti */
    case "monitor-braggio":
      content = <MonitorBraggioPanel />;
      break;
  }
  /* Ogni pannello occupa l'intera larghezza della griglia della scheda HUD. */
  return <div className="col-span-12">{content}</div>;
}

/* ── Tag perimetri: chip compatto su ogni elemento ──────────────────── */

function TagChip({ tags, className }: { tags: TagId[]; className?: string }) {
  return (
    <span className={cn("flex shrink-0 flex-wrap items-center gap-1", className)}>
      {tags.map((t) => {
        const tag = PERIMETER_TAGS.find((p) => p.id === t);
        if (!tag) return null;
        return (
          <span
            key={t}
            title={tag.label}
            className="jv-label flex items-center gap-1 whitespace-nowrap !text-[11px]"
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: tag.color }} aria-hidden />
            {tag.short}
          </span>
        );
      })}
    </span>
  );
}

/* Filtro per tag: un elemento è visibile se ha ALMENO un tag attivo. */
function hasActiveTag(itemTags: readonly TagId[], active: TagId[]) {
  return itemTags.some((t) => active.includes(t));
}

/* Stato vuoto del filtro (esplicito, mai un elenco che scompare a vuoto) */
function FilterEmpty({ what }: { what: string }) {
  return (
    <li className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-4">
      <span className="jv-label">{what}: nessun elemento per i perimetri selezionati</span>
    </li>
  );
}

/* ── Panoramica di una sezione: card delle sottocategorie (indentate) ── */

const SUB_DESCS: Record<string, string> = {
  liquidita: "Saldo, uscite certe a 30 giorni e margine libero",
  fisco: "F24, ritenute e adempimenti del mese",
  "costi-fissi": "Impegni mensili ricorrenti dello studio",
  rimborsi: "Note spese presentate e rimborsate",
  "riunioni-future": "Agenda del giorno e conflitti",
  "riunioni-note": "Decisioni e azioni dalle trascrizioni",
  "archivio-video": "2.531 video con trascrizione AI",
  "monitor-braggio": "In allestimento, arriva negli sprint successivi",
};


function SectionOverview({ id, onNavigate }: { id: string; onNavigate?: (id: string) => void }) {
  const section = NAV_TREE.find((s) => s.id === id);
  if (!section) return null;
  return (
    <section aria-label={`${section.label}: sottocategorie`} className="jv-section">
      <h2 className="mb-4 font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
        Sottocategorie
      </h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {section.subs.map((sub, i) => {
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
                className="group flex h-full w-full flex-col items-start gap-1.5 rounded-md bg-[var(--jv-inset)] p-4 text-left outline-none transition-colors duration-200 hover:bg-[color-mix(in_oklab,var(--jv-cobalt)_6%,var(--jv-inset))] focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt)]/70"
              >
                <span className="text-[14px] font-semibold text-[var(--jv-ink)] transition-colors group-hover:text-[var(--jv-cobalt)]">{sub.label}</span>
                <span className="jv-label">{SUB_DESCS[sub.id]}</span>
                {sub.badge && (
                  <Badge variant={sub.badgeTone === "attenzione" ? "amber" : "neutral"} className="jv-num mt-auto">
                    {sub.badge}
                  </Badge>
                )}
              </button>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

/* ── Riunioni · Agenda di oggi: timeline + elenco esplicito ──────────── */

const MEETING_STATE_META = {
  "in-corso": { label: "In corso", cls: "bg-[var(--jv-orange-soft)] text-[var(--jv-amber-ink)]", bar: "#F59E0B", dot: "bg-[var(--jv-amber)]", pulse: true },
  prossima: { label: "Prossima", cls: "bg-[rgba(29,92,214,0.08)] text-[var(--jv-ink)]", bar: "#1D5CD6", dot: "bg-[var(--jv-cobalt)]", pulse: false },
  confermata: { label: "Confermata", cls: "bg-[rgba(148,163,184,0.22)] text-[var(--jv-text-dim)]", bar: "#94A3B8", dot: "bg-[var(--jv-steel)]", pulse: false },
  "da-spostare": { label: "Da spostare", cls: "bg-[var(--jv-rust-soft)] text-[var(--jv-amber-ink)]", bar: "#B45309", dot: "bg-[var(--jv-amber-ink)]", pulse: false },
} as const;

const DURATION_MIN: Record<string, number> = { "60 min": 60, "90 min": 90, "45 min": 45 };
const DAY_START = 9 * 60;
const DAY_END = 18 * 60;
const DAY_SPAN = DAY_END - DAY_START;

function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function MeetingsPanel({ tags }: { tags: TagId[] }) {
  const meetings = MEETINGS_TODAY.filter((m) => hasActiveTag(m.tags, tags));
  const inCorso = meetings.filter((m) => m.state === "in-corso").length;
  const daSpostare = meetings.filter((m) => m.state === "da-spostare").length;

  return (
    <section
      aria-label="Riunioni e Zoom: agenda di oggi"
      className="jv-section flex flex-col"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Agenda di oggi
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="jv-label">
            {meetings.length} riunioni
          </span>
          {inCorso > 0 && (
            <span className="jv-label flex items-center gap-1.5 !text-[var(--jv-amber-ink)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--jv-amber)]" aria-hidden />
              {inCorso} in corso
            </span>
          )}
          {daSpostare > 0 && (
            <span className="jv-label flex items-center gap-1.5 !text-[var(--jv-amber-ink)]">
              <TriangleAlert className="h-3 w-3" aria-hidden />
              {daSpostare} da spostare
            </span>
          )}
        </div>
      </div>

      {/* Timeline 09:00 → 18:00 (posizione = dato, mai solo colore) */}
      <div className="mb-5 rounded-md bg-[var(--jv-inset)] p-3">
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
          {meetings.map((m, i) => {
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
                title={`${m.time}, ${m.title}, ${meta.label.toLowerCase()}`}
              >
                <span className="jv-num absolute inset-x-1 top-1 truncate text-[10px] font-semibold text-[var(--jv-ink)]">
                  {m.time}
                </span>
                <span className="jv-label absolute inset-x-1 bottom-1 truncate !text-[10px]">{m.place}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* elenco esplicito */}
      <ul className="relative grid grid-cols-1 gap-2 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
        {meetings.map((m, i) => {
          const meta = MEETING_STATE_META[m.state];
          return (
            <motion.li
              key={m.id}
              {...listItemMotion(i + 1)}
              className="flex items-center gap-3 rounded-md bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:bg-[color-mix(in_oklab,var(--jv-slate)_75%,var(--jv-inset))]"
            >
              <span className="jv-num w-[42px] shrink-0 text-[13px] font-semibold text-[var(--jv-ink)]">{m.time}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[12.5px] font-medium text-[var(--jv-ink)]">{m.title}</span>
                  {m.state === "da-spostare" && (
                    <TriangleAlert className="h-3 w-3 shrink-0 text-[var(--jv-amber-ink)]" aria-label="Conflitto da risolvere" />
                  )}
                </span>
                <span className="jv-label mt-0.5 truncate">
                  {m.tutor}, {m.place}, {m.duration}
                </span>
              </span>
              <TagChip tags={m.tags} className="hidden xl:flex" />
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
        </AnimatePresence>
        {meetings.length === 0 && <FilterEmpty what="Agenda di oggi" />}
      </ul>
    </section>
  );
}

/* ── Ufficio · Postazioni e aule: mosaico degli spazi ────────────────── */

const STATION_STATE_META: Record<StationState, { label: string; dot: string; cls: string; border: string }> = {
  occupata: { label: "Occupata", dot: "bg-[var(--jv-amber)]", cls: "text-[var(--jv-amber-ink)]", border: "border-[var(--jv-amber)]/45" },
  prenotata: { label: "Prenotata", dot: "bg-[var(--jv-cobalt)]", cls: "text-[var(--jv-ink)]", border: "border-[var(--jv-cobalt)]/30" },
  libera: { label: "Libera", dot: "bg-[var(--jv-steel)]", cls: "text-[var(--jv-text-dim)]", border: "border-[var(--jv-border)]" },
};

export function StationsPanel({ tags }: { tags: TagId[] }) {
  const stations = STATIONS.filter((st) => hasActiveTag(st.tags, tags));
  return (
    <section
      aria-label="Postazioni e aule: stato degli spazi"
      className="jv-section flex flex-col"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Postazioni e aule
        </h2>
        <span className="jv-label">
          {stations.filter((s) => s.state === "occupata").length} occupate, {stations.filter((s) => s.state === "prenotata").length} prenotate, {stations.filter((s) => s.state === "libera").length} libere
        </span>
      </div>

      {/* mosaico postazioni */}
      <div className="relative grid grid-cols-1 gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
        {stations.map((st, i) => {
          const meta = STATION_STATE_META[st.state];
          return (
            <motion.div
              key={st.id}
              {...listItemMotion(i, "y")}
              className={cn(
                "flex flex-col gap-1 rounded-lg border bg-[var(--jv-inset)] px-3 py-2.5",
                meta.border,
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[12.5px] font-semibold text-[var(--jv-ink)]">
                  <motion.span
                    className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
                    animate={st.state === "occupata" ? { opacity: [1, 0.4, 1] } : {}}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    aria-hidden
                  />
                  {st.label}
                </span>
                <span className={cn("jv-label !text-[10.5px]", meta.cls)}>{meta.label}</span>
              </div>
              <p className="text-[11px] leading-snug text-[var(--jv-text-dim)]">{st.detail}</p>
              <TagChip tags={st.tags} className="mt-0.5" />
            </motion.div>
          );
        })}
        </AnimatePresence>
        {stations.length === 0 && (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-4 sm:col-span-2 2xl:col-span-3">
            <span className="jv-label">Nessuna postazione per i perimetri selezionati</span>
          </div>
        )}
      </div>
    </section>
  );
}

/* ── Ufficio · Collaboratori e contatti ─────────────────────────────── */

export function CrmPanel({ tags }: { tags: TagId[] }) {
  const contacts = CRM_CONTACTS.filter((c) => hasActiveTag([TAG_OF_ENTITY[c.entity]], tags));
  return (
    <section aria-label="Collaboratori e contatti" className="jv-section flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Collaboratori e contatti
        </h2>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-[var(--jv-border-strong)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--jv-text-dim)] outline-none transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)] focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt)]/70"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Nuovo contatto
        </button>
      </div>

      <p className="jv-label mb-2">Contatti chiave ({contacts.length})</p>
      <ul className="relative grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
        {contacts.map((c, i) => (
          <motion.li
            key={c.id}
            {...listItemMotion(i, "y")}
            className="flex items-center gap-3 rounded-md bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:bg-[color-mix(in_oklab,var(--jv-slate)_75%,var(--jv-inset))]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--jv-ice)_16%,transparent)] font-display text-[12px] font-bold text-[var(--jv-ink)]">
              {c.name.split(" ").map((w) => w[0]).join("")}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[12.5px] font-medium text-[var(--jv-ink)]">{c.name}</span>
              <span className="jv-label mt-0.5 block truncate">
                {c.role}, {c.events}
              </span>
            </span>
            <TagChip tags={[TAG_OF_ENTITY[c.entity]]} />
          </motion.li>
        ))}
        </AnimatePresence>
        {contacts.length === 0 && <FilterEmpty what="Contatti" />}
      </ul>
    </section>
  );
}

/* ── Ufficio e collaboratori: postazioni + contatti ─────────────────── */

function UfficioPanel({ tags }: { tags: TagId[] }) {
  return (
    <div className="flex flex-col gap-4">
      <StationsPanel tags={tags} />
      <CrmPanel tags={tags} />
    </div>
  );
}

/* ── Soldi · Fisco: adempimenti e versamenti ────────────────────────── */

const FISCO_ROWS: Array<{ name: string; due: string; amount: number; state: "da-pagare" | "pagato" | "inviata"; tags: TagId[] }> = [
  { name: "F24 IVA 4° trimestre", due: "16/12/2026", amount: 4180.0, state: "da-pagare", tags: ["GENIO"] },
  { name: "Ritenute dipendenti di novembre", due: "16/12/2026", amount: 1120.0, state: "da-pagare", tags: ["GENIO"] },
  { name: "Contributi INPS di novembre", due: "20/12/2026", amount: 890.0, state: "da-pagare", tags: ["PIVA"] },
  { name: "Acconto IRPEF 2026", due: "30/05/2026", amount: 2760.0, state: "pagato", tags: ["PIVA"] },
  { name: "Consulenza fiscale LBC", due: "10/12/2026", amount: 450.0, state: "da-pagare", tags: ["LBC"] },
];

const FISCO_STATE = {
  "da-pagare": { label: "Da pagare", variant: "amber" },
  pagato: { label: "Pagato", variant: "neutral" },
  inviata: { label: "Inviata", variant: "cobalt" },
} as const;

function FiscoPanel({ tags }: { tags: TagId[] }) {
  const rows = FISCO_ROWS.filter((r) => hasActiveTag(r.tags, tags));
  const daPagare = rows.filter((r) => r.state === "da-pagare").reduce((s, r) => s + r.amount, 0);
  return (
    <section aria-label="Fisco: adempimenti e versamenti" className="jv-section flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Adempimenti del periodo
        </h2>
        <span className="jv-label !text-[var(--jv-amber-ink)]">
          Da pagare: <span className="jv-num font-semibold">{fmtEUR(daPagare)}</span>
        </span>
      </div>
      <ul className="relative grid grid-cols-1 gap-2">
        <AnimatePresence mode="popLayout">
        {rows.map((r, i) => {
          const st = FISCO_STATE[r.state];
          return (
            <motion.li
              key={r.name}
              {...listItemMotion(i)}
              className="flex items-center gap-3 rounded-md bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:bg-[color-mix(in_oklab,var(--jv-slate)_75%,var(--jv-inset))]"
            >
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12.5px] font-medium text-[var(--jv-ink)]">{r.name}</span>
                <span className="jv-label mt-0.5 block">scadenza {r.due}</span>
              </span>
              <TagChip tags={r.tags} className="hidden sm:flex" />
              <span className="jv-num shrink-0 text-[13px] font-semibold text-[var(--jv-ink)]">
                {r.amount > 0 ? fmtEUR(r.amount) : "—"}
              </span>
              <Badge variant={st.variant} className="shrink-0">{st.label}</Badge>
            </motion.li>
          );
        })}
        </AnimatePresence>
        {rows.length === 0 && <FilterEmpty what="Adempimenti" />}
      </ul>
      <p className="jv-label mt-3 leading-relaxed">
        Promemoria H−24 via Telegram prima di ogni scadenza. Gli importi citano sempre la fonte (SRS RF-5.6.3).
      </p>
    </section>
  );
}

/* ── Soldi · Costi fissi: impegni mensili ricorrenti ────────────────── */

const FIXED_COSTS: Array<{ name: string; amount: number; note: string; tags: TagId[] }> = [
  { name: "Collaboratori tutor", amount: 6800, note: "6 collaboratori, contratti mensili", tags: ["GENIO"] },
  { name: "Affitto aule e sede", amount: 1200, note: "contratto fino a 12/2027", tags: ["GENIO"] },
  { name: "Canoni software", amount: 340, note: "Genio, Zoom, Adobe CC, dominio", tags: ["GENIO", "LBC", "PIVA"] },
  { name: "Utenze e connettività", amount: 210, note: "fibra simmetrica 1 Gbps", tags: ["GENIO"] },
  { name: "Abbonamento catalogo video LBC", amount: 800, note: "canone mensile archivio", tags: ["LBC"] },
  { name: "Affitti e utenze personali", amount: 1850, note: "ufficio, depositi e abitazione", tags: ["PRIVATO"] },
];

function FixedCostsPanel({ tags }: { tags: TagId[] }) {
  const rows = FIXED_COSTS.filter((r) => hasActiveTag(r.tags, tags));
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const max = Math.max(...rows.map((r) => r.amount), 1);
  return (
    <section aria-label="Costi fissi mensili" className="jv-section flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Impegni mensili
        </h2>
        <span className="jv-label">
          Totale mese: <span className="jv-num font-semibold text-[var(--jv-ink)]">{fmtEUR(total)}</span>
        </span>
      </div>
      <ul className="relative grid grid-cols-1 gap-2">
        <AnimatePresence mode="popLayout">
        {rows.map((r, i) => (
          <motion.li
            key={r.name}
            {...listItemMotion(i)}
            className="rounded-md bg-[var(--jv-inset)] px-3 py-2.5"
          >
            <div className="flex items-center gap-3">
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12.5px] font-medium text-[var(--jv-ink)]">{r.name}</span>
                <span className="jv-label mt-0.5 block">{r.note}</span>
              </span>
              <TagChip tags={r.tags} className="hidden sm:flex" />
              <span className="jv-num shrink-0 text-[13px] font-semibold text-[var(--jv-ink)]">{fmtEUR(r.amount)}</span>
            </div>
            {/* barra proporzionale: la lunghezza è il dato */}
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--jv-steel)_25%,transparent)]">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "#F59E0B" }}
                initial={{ width: 0 }}
                animate={{ width: `${(r.amount / max) * 100}%` }}
                transition={{ delay: 0.25 + i * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.li>
        ))}
        </AnimatePresence>
        {rows.length === 0 && <FilterEmpty what="Impegni mensili" />}
      </ul>
    </section>
  );
}

/* ── Soldi · Rimborsi: note spese dei collaboratori ─────────────────── */

const REIMBURSEMENTS: Array<{ who: string; what: string; amount: number; date: string; state: "rimborsato" | "in-attesa"; tags: TagId[] }> = [
  { who: "Luca Bianchi", what: "Trasferta corso a Bergamo", amount: 86.4, date: "28/11/2026", state: "rimborsato", tags: ["GENIO"] },
  { who: "Maria Ricci", what: "Carburante di novembre", amount: 124.0, date: "01/12/2026", state: "in-attesa", tags: ["GENIO"] },
  { who: "Maria Ricci", what: "Materiale didattico", amount: 58.9, date: "02/12/2026", state: "in-attesa", tags: ["GENIO"] },
  { who: "Elena Ferrari", what: "Trasferta consultazione a Milano", amount: 96.0, date: "27/11/2026", state: "in-attesa", tags: ["LBC"] },
  { who: "Luca Braggion", what: "Cena team QBR", amount: 74.5, date: "25/11/2026", state: "rimborsato", tags: ["LBC"] },
];

const REIMB_STATE = {
  rimborsato: { label: "Rimborsato", variant: "neutral" },
  "in-attesa": { label: "In attesa", variant: "cobalt" },
} as const;

function ReimbursementsPanel({ tags }: { tags: TagId[] }) {
  const rows = REIMBURSEMENTS.filter((r) => hasActiveTag(r.tags, tags));
  const inAttesa = rows.filter((r) => r.state === "in-attesa").reduce((s, r) => s + r.amount, 0);
  return (
    <section aria-label="Rimborsi: note spese" className="jv-section flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Note spese
        </h2>
        <span className="jv-label">
          In attesa: <span className="jv-num font-semibold text-[var(--jv-ink)]">{fmtEUR(inAttesa)}</span>
        </span>
      </div>
      <ul className="relative grid grid-cols-1 gap-2 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
        {rows.map((r, i) => {
          const st = REIMB_STATE[r.state];
          return (
            <motion.li
              key={`${r.who}-${r.what}`}
              {...listItemMotion(i)}
              className="flex items-center gap-3 rounded-md bg-[var(--jv-inset)] px-3 py-2.5 transition-colors hover:bg-[color-mix(in_oklab,var(--jv-slate)_75%,var(--jv-inset))]"
            >
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12.5px] font-medium text-[var(--jv-ink)]">{r.what}</span>
                <span className="jv-label mt-0.5 block">
                  {r.who}, presentata il {r.date}
                </span>
              </span>
              <TagChip tags={r.tags} className="hidden xl:flex" />
              <span className="jv-num shrink-0 text-[13px] font-semibold text-[var(--jv-ink)]">{fmtEUR(r.amount)}</span>
              <Badge variant={st.variant} className="shrink-0">{st.label}</Badge>
            </motion.li>
          );
        })}
        </AnimatePresence>
        {rows.length === 0 && <FilterEmpty what="Note spese" />}
      </ul>
      <p className="jv-label mt-3 leading-relaxed">
        Le note spese arrivano da Telegram (foto + importo) e restano in attesa di conferma esplicita del Titolare.
      </p>
      <TrasferteKmPanel />
    </section>
  );
}

/* ── Riunioni · Note: decisioni e azioni dalle trascrizioni ─────────── */

const MEETING_NOTES: Array<{ meeting: string; date: string; decisions: string; actions: string; tags: TagId[] }> = [
  {
    meeting: "QBR LBC di novembre",
    date: "03/12/2026",
    decisions: "Ridurre il lead time delle trascrizioni sotto le 48 ore.",
    actions: "Kanban dedicato sulla pipeline video, a cura di JARVIS monitor",
    tags: ["LBC"],
  },
  {
    meeting: "Staff mensile",
    date: "28/11/2026",
    decisions: "Nuova tutor di matematica dal 12 gennaio.",
    actions: "Aggiornare il pannello Genio e le aule di sabato",
    tags: ["GENIO"],
  },
  {
    meeting: "Kickoff Monitor Braggio 2.0",
    date: "21/11/2026",
    decisions: "Ridisegno della dashboard di monitoraggio.",
    actions: "API pronte, interfaccia in pianificazione",
    tags: ["GENIO", "LBC"],
  },
];

function MeetingNotesPanel({ tags }: { tags: TagId[] }) {
  const notes = MEETING_NOTES.filter((n) => hasActiveTag(n.tags, tags));
  return (
    <section aria-label="Note sulle riunioni" className="jv-section flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
          Decisioni e azioni
        </h2>
        <span className="jv-label">
          estratte dalle trascrizioni AI
        </span>
      </div>
      <ul className="relative grid grid-cols-1 gap-3 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
        {notes.map((n, i) => (
          <motion.li
            key={n.meeting}
            {...listItemMotion(i, "y")}
            className="flex flex-col gap-2 rounded-md bg-[var(--jv-inset)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-semibold text-[var(--jv-ink)]">{n.meeting}</span>
              <span className="jv-label shrink-0">{n.date}</span>
            </div>
            <TagChip tags={n.tags} />
            <p className="text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]">
              <span className="font-semibold text-[var(--jv-ink)]">Decisione: </span>
              {n.decisions}
            </p>
            <p className="text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]">
              <span className="font-semibold text-[var(--jv-cobalt)]">Azione: </span>
              {n.actions}
            </p>
          </motion.li>
        ))}
        </AnimatePresence>
        {notes.length === 0 && <FilterEmpty what="Note di riunione" />}
      </ul>
    </section>
  );
}

/* ── Progetti · Monitor Braggio 2.0: sezione riservata (vuota) ──────── */

function MonitorBraggioPanel() {
  return (
    <section aria-label="Monitor Braggio 2.0: in allestimento" className="jv-section flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
      <motion.span
        className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--jv-border-strong)] bg-[var(--jv-ice-soft)]"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <MonitorDot className="h-7 w-7 text-[var(--jv-cobalt)]" aria-hidden />
      </motion.span>
      <h2 className="font-display mt-4 text-[15px] font-bold text-[var(--jv-ink)]">Monitor Braggio 2.0</h2>
      <p className="mt-2 max-w-[460px] text-[13px] leading-relaxed text-[var(--jv-text-dim)]">
        Sezione riservata. Contenuti, metriche e milestone arrivano negli sprint
        successivi.
      </p>
      <span className="jv-label mt-4">
        In allestimento
      </span>
    </section>
  );
}
