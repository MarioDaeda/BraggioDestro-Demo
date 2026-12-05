"use client";

import { useMemo } from "react";
import {
  ArrowLeft,
  FolderKanban,
  FolderOpen,
  Landmark,
  Lock,
  MessageSquare,
  Sparkles,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { NAV_TREE, VIDEO_PIPELINE } from "@/lib/jarvis/data";
import { V4ThinkingOrb, type OrbState } from "@/components/prove/v4-thinking-orb";
import { cn } from "@/lib/utils";

export type DemoRole = "OWNER" | "SEGRETERIA" | "TUTOR";

export interface V3OrbitalCoreProps {
  focusedMacro: string | null;
  onFocusMacro: (macroId: string | null) => void;
  onOpenSection: (sectionId: string) => void;
  activeJobsCount: number;
  role: DemoRole;
  allowedSections: Set<string>;
  isDark: boolean;
  onOpenChat?: (contextMacro?: string | null) => void;
  orbState?: OrbState;
}

const MACRO_ICONS: Record<string, LucideIcon> = {
  soldi: Landmark,
  ufficio: Users,
  riunioni: Video,
  progetti: FolderKanban,
};

export const NAS_PATH_OF_MACRO: Record<string, string> = {
  soldi: "/NAS/Amministrazione_Finanza/",
  ufficio: "/NAS/Ufficio_Collaboratori/",
  riunioni: "/NAS/Archivio_Video_Zoom/",
  progetti: "/NAS/Progetti_Braggio/",
};

export const NAS_PATH_OF_SECTION: Record<string, string> = {
  liquidita: "/NAS/Amministrazione/Estratti_Conto/",
  fisco: "/NAS/Amministrazione/F24_Adempimenti/",
  "costi-fissi": "/NAS/Amministrazione/Contratti_Ricorrenti/",
  rimborsi: "/NAS/Amministrazione/Note_Spese_OCR/",
  ufficio: "/NAS/Ufficio_Collaboratori/Postazioni_CRM/",
  "riunioni-future": "/NAS/Archivio_Video_Zoom/Agenda/",
  "riunioni-note": "/NAS/Archivio_Video_Zoom/Note_Sala/",
  "archivio-video": "/NAS/Archivio_Video_Zoom/Catalogo_AI/",
  "monitor-braggio": "/NAS/Progetti_Braggio/Monitor_2.0/",
};

function polarPercent(angleDeg: number, radiusPct: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    left: `${(50 + radiusPct * Math.cos(rad)).toFixed(2)}%`,
    top: `${(50 + radiusPct * Math.sin(rad)).toFixed(2)}%`,
  };
}

function polarSvg(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: (cx + r * Math.cos(rad)).toFixed(2),
    y: (cy + r * Math.sin(rad)).toFixed(2),
  };
}

export function V3OrbitalCore({
  focusedMacro,
  onFocusMacro,
  onOpenSection,
  activeJobsCount,
  role,
  allowedSections,
  isDark,
  onOpenChat,
  orbState,
}: V3OrbitalCoreProps) {
  const activeMacroObj = useMemo(
    () => (focusedMacro ? NAV_TREE.find((m) => m.id === focusedMacro) ?? null : null),
    [focusedMacro],
  );

  /* Nodi sull'orbita: al livello 0 le 4 macro-aree, al livello 1 le sottosezioni del ramo al centro */
  const orbitNodes = useMemo(() => {
    if (!activeMacroObj) {
      const angles = [-45, 45, 135, 225];
      return NAV_TREE.map((macro, idx) => {
        const hasSubs = macro.subs.length > 0;
        const allowed = hasSubs
          ? macro.subs.some((s) => allowedSections.has(s.id))
          : allowedSections.has(macro.id);
        return {
          id: macro.id,
          label: macro.label,
          subLabel: hasSubs
            ? `${macro.subs.length} sottosezioni`
            : "Sezione diretta",
          nasPath: NAS_PATH_OF_MACRO[macro.id] ?? "/NAS/",
          angle: angles[idx % angles.length],
          allowed,
          isMacro: true,
          hasSubs,
        };
      });
    }

    const subs = activeMacroObj.subs;
    const step = 360 / Math.max(subs.length, 1);
    const startAngle = subs.length === 1 ? 0 : subs.length === 3 ? -60 : -45;
    return subs.map((sub, idx) => ({
      id: sub.id,
      label: sub.label,
      subLabel: sub.badge ? `${sub.badge} elementi` : "Apri vista",
      nasPath: NAS_PATH_OF_SECTION[sub.id] ?? "/NAS/",
      angle: startAngle + idx * step,
      allowed: allowedSections.has(sub.id),
      isMacro: false,
      hasSubs: false,
    }));
  }, [activeMacroObj, allowedSections]);

  const tickAngles = Array.from({ length: 36 }, (_, i) => i * 10);
  const CenterIcon = activeMacroObj
    ? (MACRO_ICONS[activeMacroObj.id] ?? FolderOpen)
    : Sparkles;

  return (
    <div className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      {/* Header + Breadcrumb ricorsivo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="jv-label">
            {activeMacroObj ? "Ramo attivo al centro" : "Orbita Operativa · Livello 0"}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-[var(--jv-ink)]">
            <button
              type="button"
              onClick={() => onFocusMacro(null)}
              className={cn(
                "transition-colors",
                activeMacroObj
                  ? "text-[var(--jv-text-dim)] hover:text-[var(--jv-cobalt)]"
                  : "text-[var(--jv-ink)]",
              )}
            >
              JARVIS Core
            </button>
            {activeMacroObj && (
              <>
                <span className="text-[var(--jv-text-faint)]">/</span>
                <span className="truncate text-[var(--jv-cobalt)]">
                  {activeMacroObj.label}
                </span>
              </>
            )}
          </div>
        </div>

        {activeMacroObj && (
          <button
            type="button"
            onClick={() => onFocusMacro(null)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] font-medium text-[var(--jv-ink)] transition-colors hover:border-[var(--jv-cobalt)] hover:text-[var(--jv-cobalt)]"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden />
            <span>Core</span>
          </button>
        )}
      </div>

      {/* Scena Orbitale SVG + Nodi interattivi */}
      <div className="relative mx-auto aspect-square w-full max-w-[360px] select-none">
        <svg
          viewBox="0 0 360 360"
          className="h-full w-full"
          role="img"
          aria-label="Orbita operativa JARVIS"
        >
          <defs>
            <radialGradient id="v3OrbitGlow" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor="var(--jv-cobalt)"
                stopOpacity={isDark ? 0.16 : 0.08}
              />
              <stop offset="68%" stopColor="var(--jv-cobalt)" stopOpacity={0.03} />
              <stop offset="100%" stopColor="var(--jv-cobalt)" stopOpacity={0} />
            </radialGradient>
          </defs>

          <circle cx={180} cy={180} r={168} fill="url(#v3OrbitGlow)" />
          {/* Anello esterno orbita nodi */}
          <circle
            cx={180}
            cy={180}
            r={132}
            fill="none"
            stroke="var(--jv-border-strong)"
            strokeDasharray="4 4"
            strokeWidth={1}
          />
          {/* Ghiera graduata hardware */}
          <circle
            cx={180}
            cy={180}
            r={160}
            fill="none"
            stroke="var(--jv-border)"
            strokeWidth={1}
          />
          {tickAngles.map((deg) => {
            const major = deg % 90 === 0;
            const pA = polarSvg(180, 180, major ? 155 : 158, deg);
            const pB = polarSvg(180, 180, 164, deg);
            return (
              <line
                key={deg}
                x1={pA.x}
                y1={pA.y}
                x2={pB.x}
                y2={pB.y}
                stroke={major ? "var(--jv-text-faint)" : "var(--jv-border)"}
                strokeWidth={major ? 1.4 : 0.9}
              />
            );
          })}

          {/* Raggi di collegamento dal nucleo verso i nodi */}
          {orbitNodes.map((node) => {
            const pEnd = polarSvg(180, 180, 132, node.angle);
            return (
              <line
                key={node.id}
                x1="180"
                y1="180"
                x2={pEnd.x}
                y2={pEnd.y}
                stroke={node.allowed ? "var(--jv-cobalt)" : "var(--jv-border)"}
                strokeOpacity={node.allowed ? 0.35 : 0.25}
                strokeWidth={1.2}
              />
            );
          })}
        </svg>

        {/* Nucleo centrale cliccabile */}
        <button
          type="button"
          onClick={() => {
            if (activeMacroObj) {
              onFocusMacro(null);
            } else if (onOpenChat) {
              onOpenChat(null);
            }
          }}
          className={cn(
            "absolute left-1/2 top-1/2 flex h-[122px] w-[122px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 bg-[var(--jv-surface)] px-2 text-center shadow-lg transition-all duration-200",
            activeMacroObj || onOpenChat
              ? "cursor-pointer border-[var(--jv-cobalt)] hover:scale-[1.04] hover:shadow-[0_0_24px_rgba(59,130,246,0.25)]"
              : "cursor-default border-[var(--jv-cobalt)]/70",
          )}
        >
          {orbState && !activeMacroObj ? (
            <V4ThinkingOrb state={orbState} size={34} />
          ) : (
            <CenterIcon className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
          )}
          <span className="mt-1 line-clamp-2 text-[12px] font-semibold leading-tight text-[var(--jv-ink)]">
            {activeMacroObj ? activeMacroObj.label : "JARVIS Core"}
          </span>
          <span className="jv-num mt-0.5 text-[10px] text-[var(--jv-cobalt)]">
            {activeMacroObj
              ? "← Torna al Core"
              : onOpenChat
                ? "Clicca per parlare"
                : `${activeJobsCount} proc. · ${VIDEO_PIPELINE.storageUsed} TB`}
          </span>
        </button>

        {/* Nodi sull'orbita */}
        {orbitNodes.map((node) => {
          const pos = polarPercent(node.angle, 37);
          const Icon = node.isMacro
            ? (MACRO_ICONS[node.id] ?? FolderOpen)
            : FolderOpen;
          return (
            <button
              key={node.id}
              type="button"
              disabled={!node.allowed}
              onClick={() => {
                if (!node.allowed) return;
                if (node.isMacro && node.hasSubs) {
                  onFocusMacro(node.id);
                } else {
                  onOpenSection(node.id);
                }
              }}
              style={{ left: pos.left, top: pos.top }}
              title={
                node.allowed
                  ? `${node.label} (${node.nasPath})`
                  : `Non autorizzato per il ruolo ${role}`
              }
              className={cn(
                "absolute flex w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-xl border px-2 py-1.5 text-center shadow-md backdrop-blur transition-all duration-200",
                node.allowed
                  ? "cursor-pointer border-[var(--jv-border-strong)] bg-[var(--jv-surface)]/95 hover:scale-105 hover:border-[var(--jv-cobalt)]"
                  : "cursor-not-allowed border-[var(--jv-border)] bg-[var(--jv-inset)]/80 opacity-50",
              )}
            >
              <div className="flex items-center gap-1">
                {node.allowed ? (
                  <Icon className="h-3 w-3 shrink-0 text-[var(--jv-cobalt)]" aria-hidden />
                ) : (
                  <Lock className="h-3 w-3 shrink-0 text-[var(--jv-text-faint)]" aria-hidden />
                )}
                <span className="truncate text-[11px] font-semibold text-[var(--jv-ink)]">
                  {node.label}
                </span>
              </div>
              <span className="mt-0.5 truncate text-[9.5px] text-[var(--jv-text-dim)]">
                {node.allowed ? node.subLabel : "RBAC bloccato"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Barra rapida inferiore coerente col livello corrente */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {activeMacroObj && onOpenChat && (
          <button
            type="button"
            onClick={() => onOpenChat(activeMacroObj.id)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] px-3 py-1 text-[11px] font-semibold text-[var(--jv-cobalt)] transition-colors hover:bg-[color-mix(in_oklab,var(--jv-cobalt)_22%,transparent)]"
          >
            <MessageSquare className="h-3 w-3" aria-hidden />
            <span>Parla con JARVIS su {activeMacroObj.label}</span>
          </button>
        )}
        {orbitNodes.map((node) => (
          <button
            key={node.id}
            type="button"
            disabled={!node.allowed}
            onClick={() => {
              if (!node.allowed) return;
              if (node.isMacro && node.hasSubs) {
                onFocusMacro(node.id);
              } else {
                onOpenSection(node.id);
              }
            }}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
              node.allowed
                ? "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)] hover:text-[var(--jv-cobalt)]"
                : "cursor-not-allowed border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-faint)] opacity-50",
            )}
          >
            {node.label}
          </button>
        ))}
      </div>
    </div>
  );
}
