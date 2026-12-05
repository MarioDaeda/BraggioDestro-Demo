"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Ban,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileCheck2,
  FileText,
  FolderOpen,
  FolderUp,
  Lock,
  Monitor,
  Moon,
  Paperclip,
  SendHorizontal,
  ShieldAlert,
  Smartphone,
  Sun,
} from "lucide-react";
import { SectionWindowBody } from "@/components/jarvis/section-window";
import { SECTION_META } from "@/components/jarvis/section-panels";
import {
  NAS_PATH_OF_MACRO,
  NAS_PATH_OF_SECTION,
  type DemoRole,
} from "@/components/prove/v3-orbital-core";
import {
  orbStateLabel,
  V4ThinkingOrb,
  type OrbState,
} from "@/components/prove/v4-thinking-orb";
import {
  DEADLINES,
  FINANCE_BY_ENTITY,
  MEETINGS_TODAY,
  NAV_PARENT_OF,
  NAV_TREE,
  VIDEO_PIPELINE,
} from "@/lib/jarvis/data";
import { fmtEUR, fmtNum } from "@/lib/jarvis/format";
import {
  calcolaTotaliTrasferte,
  TRASFERTE_2026,
  type TrasfertaRow,
} from "@/lib/jarvis/trasferte-2026";
import { cn } from "@/lib/utils";

/*
  ── V6 · Arco Rotante (Desktop + Telefono) ─────────────────────────────
  Ispirata a Hello Monday (08_half_circle_rotary_dial_hello_monday.png):
  · Semicerchio rotante a sinistra con posizioni 00..04 (click, rotella,
    frecce ↑/↓, swipe touch).
  · Ruotando sull'arco, la voce attiva si centra sull'asse e apre a destra
    (o sotto su telefono) le sue sottosezioni o la chat JARVIS (00).
  · Toggle Desktop / Telefono (390px) per testare le due versioni sullo
    stesso contesto e sugli stessi dati reali (trasferte 2026, F24, NAS).
*/

const DARK_THEME_VARS: CSSProperties = {
  ["--jv-bg" as string]: "#0B0F17",
  ["--jv-surface" as string]: "#121826",
  ["--jv-slate" as string]: "#1A2234",
  ["--jv-steel" as string]: "#64748B",
  ["--jv-chrome" as string]: "#243047",
  ["--jv-cobalt" as string]: "#3B82F6",
  ["--jv-cobalt-bright" as string]: "#60A5FA",
  ["--jv-ink" as string]: "#F1F5F9",
  ["--jv-amber" as string]: "#F59E0B",
  ["--jv-amber-ink" as string]: "#FBBF24",
  ["--jv-panel" as string]: "#121826",
  ["--jv-panel-2" as string]: "#161E30",
  ["--jv-inset" as string]: "#0F1522",
  ["--jv-border" as string]: "rgba(148, 163, 184, 0.16)",
  ["--jv-border-strong" as string]: "rgba(148, 163, 184, 0.34)",
  ["--jv-text-dim" as string]: "#94A3B8",
  ["--jv-text-faint" as string]: "#64748B",
  ["--jv-orange-soft" as string]: "rgba(245, 158, 11, 0.16)",
  ["--jv-ice-soft" as string]: "rgba(59, 130, 246, 0.14)",
  ["--background" as string]: "#0B0F17",
  ["--foreground" as string]: "#F1F5F9",
  ["--card" as string]: "#121826",
  ["--card-foreground" as string]: "#F1F5F9",
  ["--popover" as string]: "#121826",
  ["--popover-foreground" as string]: "#F1F5F9",
  ["--secondary" as string]: "#1A2234",
  ["--muted" as string]: "#1A2234",
  ["--muted-foreground" as string]: "#94A3B8",
  ["--border" as string]: "rgba(148, 163, 184, 0.16)",
};

const ROLE_ALLOWED_SECTIONS: Record<DemoRole, Set<string>> = {
  OWNER: new Set([
    "home",
    "soldi",
    "liquidita",
    "fisco",
    "costi-fissi",
    "rimborsi",
    "ufficio",
    "riunioni",
    "riunioni-future",
    "riunioni-note",
    "archivio-video",
    "progetti",
    "monitor-braggio",
  ]),
  SEGRETERIA: new Set([
    "home",
    "fisco",
    "ufficio",
    "riunioni",
    "riunioni-future",
    "riunioni-note",
    "archivio-video",
  ]),
  TUTOR: new Set([
    "home",
    "riunioni",
    "riunioni-future",
    "riunioni-note",
    "archivio-video",
    "progetti",
    "monitor-braggio",
  ]),
};

interface DialItem {
  num: string;
  id: string;
  label: string;
  subtitle: string;
}

const DIAL_ITEMS: DialItem[] = [
  {
    num: "00",
    id: "jarvis",
    label: "JARVIS",
    subtitle: "Parla in linguaggio naturale, archivia su NAS ed esegui azioni.",
  },
  {
    num: "01",
    id: "soldi",
    label: "Soldi",
    subtitle: "Liquidità, F24, costi fissi e rimborsi chilometrici 2026.",
  },
  {
    num: "02",
    id: "ufficio",
    label: "Ufficio",
    subtitle: "Postazioni, collaboratori e contatti operativi dello studio.",
  },
  {
    num: "03",
    id: "riunioni",
    label: "Riunioni",
    subtitle: "Agenda, note di sala e archivio video NAS con trascrizioni.",
  },
  {
    num: "04",
    id: "progetti",
    label: "Progetti",
    subtitle: "Stato avanzamento progetti e Monitor Braggio 2.0.",
  },
];

interface V6ActionCard {
  id: string;
  title: string;
  meta: string;
  nasPath: string;
  addsTelegramTrip?: boolean;
  status: "pending" | "confirmed" | "cancelled";
}

interface V6Message {
  id: string;
  sender: "user" | "jarvis";
  text: string;
  summary?: Array<{ label: string; value: string }>;
  openSectionId?: string;
  action?: V6ActionCard;
}

export default function V6ArcoRotantePage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [role, setRole] = useState<DemoRole>("OWNER");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [openedSection, setOpenedSection] = useState<string | null>(null);

  const [trasferteRows, setTrasferteRows] = useState<TrasfertaRow[]>(TRASFERTE_2026);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<V6Message[]>([]);
  const [nasEdits, setNasEdits] = useState<Record<string, string>>({});
  const [recentDone, setRecentDone] = useState(false);

  const lastWheelRef = useRef<number>(0);
  const touchYRef = useRef<number | null>(null);

  const isDark = theme === "dark";
  const isMobilePreview = viewportMode === "mobile";
  const allowedSections = ROLE_ALLOWED_SECTIONS[role];
  const activeDial = DIAL_ITEMS[activeIndex] ?? DIAL_ITEMS[0];
  const totalsTrasferte = useMemo(() => calcolaTotaliTrasferte(trasferteRows), [trasferteRows]);

  const hasPending = messages.some((m) => m.action?.status === "pending");
  const orbState: OrbState = hasPending ? "composing" : recentDone ? "done" : "idle";

  useEffect(() => {
    if (!recentDone) return;
    const t = window.setTimeout(() => setRecentDone(false), 2200);
    return () => window.clearTimeout(t);
  }, [recentDone]);

  const stepDial = useCallback((delta: number) => {
    setActiveIndex((prev) => Math.max(0, Math.min(DIAL_ITEMS.length - 1, prev + delta)));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (openedSection) {
        if (e.key === "Escape") setOpenedSection(null);
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        stepDial(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        stepDial(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openedSection, stepDial]);

  const handleWheel = (e: React.WheelEvent) => {
    if (openedSection) return;
    const now = Date.now();
    if (now - lastWheelRef.current < 160) return;
    if (Math.abs(e.deltaY) < 12) return;
    lastWheelRef.current = now;
    stepDial(e.deltaY > 0 ? 1 : -1);
  };

  const sendPrompt = useCallback(
    (raw: string) => {
      const clean = raw.trim();
      if (!clean) return;
      const q = clean.toLowerCase();
      const userMsg: V6Message = { id: `u-${Date.now()}`, sender: "user", text: clean };
      let reply: V6Message;

      if (q.includes("telegram") || q.includes("a14") || q.includes("pedaggio")) {
        if (role === "TUTOR") {
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: "RBAC (RNF-4): il profilo Tutor non può registrare rimborsi chilometrici.",
          };
        } else {
          const actId = `act-${Date.now()}`;
          const path = "/NAS/Genio_SRL/Trasferte_2026/Telegram_OCR/";
          setNasEdits((p) => ({ ...p, [actId]: path }));
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: "Ho estratto la tratta dalla ricevuta Telegram. Conferma il percorso NAS:",
            action: {
              id: actId,
              title: "Rimini Sud → Bologna S.Lazzaro (119 km + 15 int.)",
              meta: "81,57 € KM + 8,90 € pedaggio = 90,47 €",
              nasPath: path,
              addsTelegramTrip: true,
              status: "pending",
            },
          };
        }
      } else if (q.includes("rimborso") || q.includes("km") || q.includes("trasfert")) {
        if (role !== "OWNER") {
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: `RBAC Zero-Access: i rimborsi chilometrici non sono visibili al ruolo ${role}.`,
          };
        } else {
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: `Riepilogo reale sulle ${trasferteRows.length} tratte 2026:`,
            summary: [
              { label: "Rimborso KM", value: fmtEUR(totalsTrasferte.rimborsoKm) },
              { label: "KM Totali", value: `${fmtNum(totalsTrasferte.kmTotali)} km` },
              { label: "Pedaggi", value: fmtEUR(totalsTrasferte.pedaggi) },
            ],
            openSectionId: "rimborsi",
          };
        }
      } else if (q.includes("f24") || q.includes("scadenz")) {
        if (role === "TUTOR") {
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: "RBAC: il ruolo Tutor non ha accesso alle scadenze F24.",
          };
        } else {
          const list = DEADLINES.filter((d) =>
            role === "SEGRETERIA" ? d.entity === "GENIO_SRL" : true,
          ).slice(0, 3);
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: role === "SEGRETERIA" ? "Scadenze F24 (solo Genio S.r.l.):" : "Prossime scadenze F24:",
            summary: list.map((d) => ({ label: `${d.title} (${d.due})`, value: fmtEUR(d.amount) })),
            openSectionId: "fisco",
          };
        }
      } else if (q.includes("liquid") || q.includes("cassa") || q.includes("soldi")) {
        if (role !== "OWNER") {
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: `RBAC Zero-Access (RNF-4): la liquidità consolidata è riservata all'Owner.`,
          };
        } else {
          reply = {
            id: `j-${Date.now()}`,
            sender: "jarvis",
            text: "Liquidità consolidata (4 perimetri):",
            summary: [
              { label: "Saldo cassa", value: fmtEUR(FINANCE_BY_ENTITY.TUTTI.saldo) },
              { label: "Uscite certe", value: `-${fmtEUR(FINANCE_BY_ENTITY.TUTTI.usciteCerte)}` },
              { label: "Margine libero", value: fmtEUR(FINANCE_BY_ENTITY.TUTTI.margineLibero) },
            ],
            openSectionId: "liquidita",
          };
        }
      } else if (q.includes("video") || q.includes("zoom") || q.includes("riunion")) {
        reply = {
          id: `j-${Date.now()}`,
          sender: "jarvis",
          text: `${MEETINGS_TODAY.length} riunioni oggi · ${VIDEO_PIPELINE.catalogati} video catalogati su NAS (${VIDEO_PIPELINE.storageUsed} TB).`,
          openSectionId: "archivio-video",
        };
      } else {
        const actId = `act-${Date.now()}`;
        const path = "/NAS/Genio_SRL/Inbox_AI/";
        setNasEdits((p) => ({ ...p, [actId]: path }));
        reply = {
          id: `j-${Date.now()}`,
          sender: "jarvis",
          text: "Pronto per archiviare ed eseguire. Conferma il percorso NAS:",
          action: {
            id: actId,
            title: clean,
            meta: `Ruolo ${role} · Archiviazione automatica`,
            nasPath: path,
            status: "pending",
          },
        };
      }

      setMessages((prev) => [...prev, userMsg, reply]);
      setInput("");
    },
    [role, totalsTrasferte, trasferteRows.length],
  );

  const confirmAction = (msgId: string, act: V6ActionCard) => {
    const finalPath = nasEdits[act.id]?.trim() || act.nasPath;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.action
          ? { ...m, action: { ...m.action, nasPath: finalPath, status: "confirmed" } }
          : m,
      ),
    );
    setRecentDone(true);
    if (act.addsTelegramTrip) {
      setTrasferteRows((prev) => [
        {
          id: `TG-${Date.now()}`,
          rowNum: prev.length + 4,
          who: "LUCA",
          partenzaData: "05/12",
          arrivoData: "05/12",
          cittaPartenza: "Rimini Sud",
          cittaArrivo: "Bologna S.Lazzaro",
          kmMaps: 119,
          kmInterni: 15,
          giorniTrasferta: 1,
          pedaggio: 8.9,
          cibo: 0,
          alloggio: 0,
          extra: 0,
          evento: "Foto ricevuta Telegram (A14)",
          esclusaKm: false,
          source: "telegram-photo",
        },
        ...prev,
      ]);
    }
  };

  const cancelAction = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.action ? { ...m, action: { ...m.action, status: "cancelled" } } : m,
      ),
    );
  };

  /* Sottosezioni del ramo attivo sull'arco (01..04) */
  const activeBranchMacro = useMemo(
    () => NAV_TREE.find((m) => m.id === activeDial.id) ?? null,
    [activeDial.id],
  );

  const parentMacro = useMemo(() => {
    if (!openedSection) return null;
    const pId = NAV_PARENT_OF[openedSection] ?? openedSection;
    return NAV_TREE.find((s) => s.id === pId) ?? null;
  }, [openedSection]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={isDark ? DARK_THEME_VARS : undefined}
        className={cn(
          "flex h-screen flex-col overflow-hidden bg-[var(--jv-bg)] text-[var(--jv-ink)] transition-colors duration-200",
          isDark && "dark",
        )}
      >
        {/* TopBar minimale */}
        <header className="z-30 flex h-[56px] shrink-0 items-center justify-between gap-2 border-b border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 md:px-5">
          <div className="flex items-center gap-2">
            <V4ThinkingOrb state={orbState} size={22} />
            <span className="text-[14px] font-semibold tracking-tight text-[var(--jv-ink)]">
              JARVIS
            </span>
            <span className="hidden rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2 py-0.5 text-[11px] text-[var(--jv-text-dim)] sm:inline-block">
              {orbStateLabel(orbState)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch Ruolo */}
            <div
              role="group"
              aria-label="Ruolo"
              className="hidden items-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] p-0.5 md:flex"
            >
              {(["OWNER", "SEGRETERIA", "TUTOR"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    role === r
                      ? "bg-[var(--jv-cobalt)] text-white"
                      : "text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Toggle Desktop / Telefono */}
            <div
              role="group"
              aria-label="Formato schermo"
              className="flex items-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewportMode("desktop")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  !isMobilePreview
                    ? "bg-[var(--jv-cobalt)] text-white"
                    : "text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
                )}
              >
                <Monitor className="h-3 w-3" aria-hidden />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode("mobile")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  isMobilePreview
                    ? "bg-[var(--jv-cobalt)] text-white"
                    : "text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
                )}
              >
                <Smartphone className="h-3 w-3" aria-hidden />
                <span className="hidden sm:inline">Telefono</span>
              </button>
            </div>

            {/* Toggle Tema */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-label={isDark ? "Passa a Light" : "Passa a Dark"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]/60"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-[var(--jv-amber)]" aria-hidden />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
              )}
            </button>
          </div>
        </header>

        {/* Contenitore principale (adattabile a Desktop o Telefono 390px) */}
        <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2 sm:p-4">
          <div
            onWheel={handleWheel}
            onTouchStart={(e) => {
              touchYRef.current = e.touches[0]?.clientY ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchYRef.current === null) return;
              const endY = e.changedTouches[0]?.clientY ?? touchYRef.current;
              const diff = touchYRef.current - endY;
              touchYRef.current = null;
              if (Math.abs(diff) > 30) stepDial(diff > 0 ? 1 : -1);
            }}
            className={cn(
              "relative flex h-full w-full flex-col overflow-hidden transition-all duration-300",
              isMobilePreview
                ? "max-h-[780px] max-w-[390px] rounded-[32px] border-[6px] border-[var(--jv-border-strong)] bg-[var(--jv-bg)] shadow-2xl"
                : "max-w-[1180px] rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] shadow-sm",
            )}
          >
            {openedSection ? (
              /* Vista dettaglio sezione */
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jv-border)] pb-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenedSection(null)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                      <span>Torna all&apos;Arco</span>
                    </button>
                    <span className="text-[12.5px] font-semibold text-[var(--jv-ink)]">
                      {SECTION_META[openedSection]?.label ?? openedSection}
                    </span>
                  </div>

                  {parentMacro && parentMacro.subs.length > 1 && allowedSections.has(openedSection) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {parentMacro.subs
                        .filter((s) => allowedSections.has(s.id))
                        .map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => setOpenedSection(sub.id)}
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-[11.5px] font-medium",
                              sub.id === openedSection
                                ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] text-[var(--jv-cobalt)]"
                                : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)]",
                            )}
                          >
                            {sub.label}
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                {allowedSections.has(openedSection) ? (
                  <SectionWindowBody
                    key={openedSection}
                    id={openedSection}
                    onNavigate={(id) => setOpenedSection(id)}
                  />
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                    <ShieldAlert className="h-9 w-9 text-[var(--jv-amber)]" aria-hidden />
                    <p className="mt-2 text-[15px] font-semibold">Accesso non autorizzato (RBAC)</p>
                    <p className="mt-1 text-[12.5px] text-[var(--jv-text-dim)]">
                      Il ruolo {role} non può accedere a questa sezione.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* Layout Semicerchio Rotante (sinistra/alto) + Contesto (destra/sotto) */
              <div
                className={cn(
                  "flex min-h-0 flex-1",
                  isMobilePreview ? "flex-col" : "flex-col md:flex-row",
                )}
              >
                {/* Semicerchio Rotante stile Hello Monday */}
                <div
                  className={cn(
                    "relative shrink-0 overflow-hidden select-none border-[var(--jv-border)]",
                    isMobilePreview
                      ? "h-[280px] w-full border-b bg-[var(--jv-surface)]"
                      : "h-[280px] w-full border-b md:h-full md:w-[400px] md:border-b-0 md:border-r lg:w-[440px]",
                  )}
                >
                  {/* Controlli su/giù discreti */}
                  <div className="absolute right-3 top-3 z-20 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => stepDial(-1)}
                      disabled={activeIndex === 0}
                      aria-label="Voce precedente"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] text-[var(--jv-text-dim)] transition-colors hover:text-[var(--jv-ink)] disabled:opacity-35"
                    >
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepDial(1)}
                      disabled={activeIndex === DIAL_ITEMS.length - 1}
                      aria-label="Voce successiva"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)] text-[var(--jv-text-dim)] transition-colors hover:text-[var(--jv-ink)] disabled:opacity-35"
                    >
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>

                  {/* Arco SVG ancorato al bordo sinistro */}
                  <svg
                    viewBox="0 0 360 440"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden
                  >
                    <circle
                      cx="-60"
                      cy="220"
                      r="210"
                      fill="none"
                      stroke="var(--jv-border-strong)"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx="150"
                      cy="220"
                      r="4"
                      fill="var(--jv-cobalt)"
                    />
                  </svg>

                  {/* Numeri rotanti lungo l'arco */}
                  <div className="relative h-full w-full">
                    {DIAL_ITEMS.map((item, idx) => {
                      const offset = idx - activeIndex;
                      const angleDeg = offset * 28;
                      const rad = (angleDeg * Math.PI) / 180;
                      const radius = isMobilePreview ? 155 : 195;
                      const originX = isMobilePreview ? -45 : -60;
                      const x = originX + radius * Math.cos(rad);
                      const yPct = 50 + (Math.sin(rad) * 38);
                      const isActive = offset === 0;
                      const visible = Math.abs(offset) <= 2;

                      if (!visible) return null;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          style={{
                            left: `${(x + 48).toFixed(1)}px`,
                            top: `${yPct.toFixed(2)}%`,
                            transform: `translateY(-50%) rotate(${(angleDeg * 0.45).toFixed(1)}deg)`,
                          }}
                          className={cn(
                            "absolute flex items-center gap-3 text-left transition-all duration-300",
                            isActive ? "z-10 opacity-100" : "opacity-35 hover:opacity-70",
                          )}
                        >
                          <span
                            className={cn(
                              "jv-num font-bold tracking-tight transition-all duration-300",
                              isActive
                                ? "text-[34px] text-[var(--jv-ink)] sm:text-[42px]"
                                : "text-[22px] text-[var(--jv-text-dim)] sm:text-[26px]",
                            )}
                          >
                            {item.num}
                          </span>

                          {isActive && (
                            <span className="max-w-[165px] sm:max-w-[195px]">
                              <span className="block text-[14px] font-semibold text-[var(--jv-ink)]">
                                {item.label}
                              </span>
                              <span className="mt-0.5 block text-[11px] leading-snug text-[var(--jv-text-dim)]">
                                {item.subtitle}
                              </span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <p className="pointer-events-none absolute bottom-2.5 left-4 text-[10.5px] text-[var(--jv-text-faint)]">
                    Ruota, usa ↑↓ o clicca un numero
                  </p>
                </div>

                {/* Pannello destro/inferiore: Chat JARVIS (00) o Sottosezioni del ramo (01..04) */}
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:p-6">
                  {activeDial.id === "jarvis" ? (
                    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4">
                      {messages.length === 0 ? (
                        <div className="flex flex-1 flex-col justify-center gap-4">
                          <div>
                            <p className="jv-label">00 · Assistente &amp; Archiviazione NAS ({role})</p>
                            <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-[var(--jv-ink)]">
                              Dimmi cosa archiviare o controllare.
                            </h2>
                            <p className="mt-1 text-[13px] text-[var(--jv-text-dim)]">
                              Un unico comando in linguaggio naturale: estraggo i dati, propongo la cartella NAS e aggiorno i registri.
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {[
                              "Quanto ho maturato di rimborso km nel 2026?",
                              "Quali F24 scadono a dicembre?",
                              "Qual è la liquidità consolidata?",
                            ].map((q) => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => sendPrompt(q)}
                                className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2 text-left text-[12px] text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)]"
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                          {messages.map((m) => (
                            <div
                              key={m.id}
                              className={cn(
                                "flex flex-col gap-2",
                                m.sender === "user" ? "items-end" : "items-start",
                              )}
                            >
                              <div
                                className={cn(
                                  "max-w-[92%] rounded-2xl px-3.5 py-2 text-[13px]",
                                  m.sender === "user"
                                    ? "bg-[var(--jv-cobalt)] text-white"
                                    : "border border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)]",
                                )}
                              >
                                {m.text}
                              </div>

                              {m.summary && (
                                <div className="w-full rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] p-3">
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    {m.summary.map((s) => (
                                      <div key={s.label}>
                                        <p className="text-[10.5px] text-[var(--jv-text-faint)]">
                                          {s.label}
                                        </p>
                                        <p className="jv-num text-[14px] font-bold text-[var(--jv-ink)]">
                                          {s.value}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                  {m.openSectionId && (
                                    <button
                                      type="button"
                                      onClick={() => setOpenedSection(m.openSectionId!)}
                                      className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--jv-cobalt)] hover:underline"
                                    >
                                      <span>Apri vista completa</span>
                                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                                    </button>
                                  )}
                                </div>
                              )}

                              {m.action && (
                                <div className="w-full rounded-xl border border-[color-mix(in_oklab,var(--jv-amber)_45%,transparent)] bg-[var(--jv-inset)] p-3">
                                  <p className="text-[12.5px] font-semibold text-[var(--jv-ink)]">
                                    {m.action.title}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-[var(--jv-text-dim)]">
                                    {m.action.meta}
                                  </p>
                                  <div className="mt-2">
                                    <span className="mb-1 flex items-center gap-1 text-[10.5px] text-[var(--jv-text-faint)]">
                                      <FolderUp className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                                      Destinazione NAS:
                                    </span>
                                    <input
                                      type="text"
                                      disabled={m.action.status !== "pending"}
                                      value={nasEdits[m.action.id] ?? m.action.nasPath}
                                      onChange={(e) => {
                                        const id = m.action!.id;
                                        setNasEdits((p) => ({ ...p, [id]: e.target.value }));
                                      }}
                                      className="jv-num h-8 w-full rounded-lg border border-[var(--jv-border-strong)] bg-[var(--jv-surface)] px-2.5 text-[11px] text-[var(--jv-ink)]"
                                    />
                                  </div>

                                  {m.action.status === "pending" ? (
                                    <div className="mt-2.5 flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => confirmAction(m.id, m.action!)}
                                        className="rounded-lg bg-[var(--jv-cobalt)] px-3 py-1.5 text-[11.5px] font-semibold text-white"
                                      >
                                        Conferma &amp; Archivia
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => cancelAction(m.id)}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--jv-text-dim)]"
                                      >
                                        <Ban className="h-3 w-3" aria-hidden />
                                        <span>Annulla</span>
                                      </button>
                                    </div>
                                  ) : m.action.status === "confirmed" ? (
                                    <div className="mt-2 flex items-center justify-between text-[11.5px] font-medium text-emerald-500">
                                      <span className="inline-flex items-center gap-1">
                                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                                        Archiviato su NAS
                                      </span>
                                      {m.action.addsTelegramTrip && (
                                        <button
                                          type="button"
                                          onClick={() => setOpenedSection("rimborsi")}
                                          className="underline"
                                        >
                                          Vedi in Rimborsi
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <p className="mt-2 text-[11px] text-[var(--jv-text-faint)]">
                                      Annullata.
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Input + allegato rapido Telegram */}
                      <div className="shrink-0 space-y-2 border-t border-[var(--jv-border)] pt-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--jv-text-faint)]">
                            <Paperclip className="h-3 w-3" aria-hidden />
                            Allega:
                          </span>
                          {role !== "TUTOR" && (
                            <button
                              type="button"
                              onClick={() => sendPrompt("Ho allegato telegram_pedaggio.jpg")}
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-0.5 text-[11px] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]"
                            >
                              <Camera className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                              <span className="jv-num">telegram_pedaggio.jpg</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => sendPrompt("Cataloga zoom_lezione.mp4 su NAS")}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-0.5 text-[11px] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]"
                          >
                            <FileText className="h-3 w-3 text-[var(--jv-cobalt)]" aria-hidden />
                            <span className="jv-num">zoom_lezione.mp4</span>
                          </button>
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            sendPrompt(input);
                          }}
                          className="flex items-center gap-2 rounded-xl border border-[var(--jv-border-strong)] bg-[var(--jv-inset)] px-2 py-1.5"
                        >
                          <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Chiedi o invia un comando a JARVIS…"
                            className="h-8 min-w-0 flex-1 bg-transparent px-2 text-[13px] text-[var(--jv-ink)] outline-none placeholder:text-[var(--jv-text-faint)]"
                          />
                          <button
                            type="submit"
                            aria-label="Invia"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--jv-cobalt)] text-white"
                          >
                            <SendHorizontal className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    /* Pannello Sottosezioni per 01..04 */
                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="jv-label">
                              {activeDial.num} · {activeDial.label}
                            </p>
                            <h2 className="mt-0.5 text-[20px] font-semibold tracking-tight text-[var(--jv-ink)]">
                              Sottosezioni disponibili
                            </h2>
                          </div>
                          <code className="jv-num rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] text-[var(--jv-text-dim)]">
                            {NAS_PATH_OF_MACRO[activeDial.id] ?? "/NAS/"}
                          </code>
                        </div>

                        <div className="mt-4 space-y-2.5">
                          {activeBranchMacro && activeBranchMacro.subs.length > 0 ? (
                            activeBranchMacro.subs.map((sub) => {
                              const allowed = allowedSections.has(sub.id);
                              const extra =
                                sub.id === "rimborsi" && role === "OWNER"
                                  ? `${fmtEUR(totalsTrasferte.rimborsoKm)} · ${trasferteRows.length} tratte`
                                  : sub.id === "fisco"
                                    ? "Scadenze F24 dicembre"
                                    : sub.id === "liquidita" && role === "OWNER"
                                      ? `Saldo ${fmtEUR(FINANCE_BY_ENTITY.TUTTI.saldo)}`
                                      : sub.id === "archivio-video"
                                        ? `${VIDEO_PIPELINE.catalogati} video catalogati`
                                        : (NAS_PATH_OF_SECTION[sub.id] ?? "/NAS/");

                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  disabled={!allowed}
                                  onClick={() => allowed && setOpenedSection(sub.id)}
                                  className={cn(
                                    "group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                                    allowed
                                      ? "border-[var(--jv-border)] bg-[var(--jv-inset)] hover:border-[var(--jv-cobalt)]"
                                      : "cursor-not-allowed border-[var(--jv-border)] bg-[var(--jv-inset)]/50 opacity-50",
                                  )}
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      {allowed ? (
                                        <FolderOpen className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
                                      ) : (
                                        <Lock className="h-4 w-4 text-[var(--jv-text-faint)]" aria-hidden />
                                      )}
                                      <span className="text-[13.5px] font-semibold text-[var(--jv-ink)]">
                                        {sub.label}
                                      </span>
                                    </div>
                                    <p className="jv-num mt-0.5 truncate pl-6 text-[11.5px] text-[var(--jv-text-dim)]">
                                      {allowed ? extra : `Non autorizzato per ruolo ${role}`}
                                    </p>
                                  </div>
                                  {allowed && (
                                    <ChevronRight
                                      className="h-4 w-4 shrink-0 text-[var(--jv-text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--jv-cobalt)]"
                                      aria-hidden
                                    />
                                  )}
                                </button>
                              );
                            })
                          ) : (
                            <button
                              type="button"
                              disabled={!allowedSections.has(activeDial.id)}
                              onClick={() => setOpenedSection(activeDial.id)}
                              className={cn(
                                "group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors",
                                allowedSections.has(activeDial.id)
                                  ? "border-[var(--jv-border)] bg-[var(--jv-inset)] hover:border-[var(--jv-cobalt)]"
                                  : "cursor-not-allowed border-[var(--jv-border)] bg-[var(--jv-inset)]/50 opacity-50",
                              )}
                            >
                              <div>
                                <p className="text-[13.5px] font-semibold text-[var(--jv-ink)]">
                                  Apri {activeDial.label}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-[var(--jv-text-dim)]">
                                  {allowedSections.has(activeDial.id)
                                    ? activeDial.subtitle
                                    : `Non autorizzato per ruolo ${role}`}
                                </p>
                              </div>
                              <ChevronRight className="h-4 w-4 text-[var(--jv-text-faint)]" aria-hidden />
                            </button>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveIndex(0)}
                        className="self-start text-[12px] font-medium text-[var(--jv-cobalt)] hover:underline"
                      >
                        ← Torna a 00 · Parla con JARVIS
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
