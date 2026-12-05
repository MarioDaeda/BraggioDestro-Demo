"use client";

import { useMemo } from "react";
import { ShieldAlert } from "lucide-react";
import { ENTITIES, type EntityId } from "@/lib/jarvis/data";
import { fmtEUR, fmtEURCompact } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

export type DemoRole = "OWNER" | "SEGRETERIA" | "TUTOR";

export interface V3PetalCoreProps {
  selectedEntity: EntityId;
  onSelectEntity: (id: EntityId) => void;
  role: DemoRole;
  isDark: boolean;
}

interface PetalSpec {
  entityId: Exclude<EntityId, "TUTTI">;
  startDeg: number;
  endDeg: number;
  labelX: number;
  labelY: number;
}

const PETAL_SPECS: PetalSpec[] = [
  { entityId: "GENIO_SRL", startDeg: -84, endDeg: -6, labelX: 222, labelY: 96 },
  { entityId: "LBC_HOLDING", startDeg: 6, endDeg: 84, labelX: 222, labelY: 226 },
  { entityId: "PIVA_TITOLARE", startDeg: 96, endDeg: 174, labelX: 98, labelY: 226 },
  { entityId: "PRIVATO", startDeg: 186, endDeg: 264, labelX: 98, labelY: 96 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function petalPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR.toFixed(2)} ${outerR.toFixed(2)} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR.toFixed(2)} ${innerR.toFixed(2)} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export function V3PetalCore({
  selectedEntity,
  onSelectEntity,
  role,
  isDark,
}: V3PetalCoreProps) {
  const perimeters = useMemo(
    () => ENTITIES.filter((e) => e.id !== "TUTTI"),
    [],
  );
  const totalBalance = useMemo(
    () => perimeters.reduce((acc, e) => acc + e.balance, 0) || 1,
    [perimeters],
  );
  const maxBalance = useMemo(
    () => Math.max(...perimeters.map((e) => e.balance), 1),
    [perimeters],
  );
  const activeEntityObj = useMemo(
    () => ENTITIES.find((e) => e.id === selectedEntity) ?? ENTITIES[0],
    [selectedEntity],
  );

  if (role !== "OWNER") {
    const items =
      role === "SEGRETERIA"
        ? [
            { label: "F24 Genio", val: "2 in scadenza" },
            { label: "Postazioni", val: "5 / 7 attive" },
            { label: "Catalogo Video", val: "Fruizione" },
          ]
        : [
            { label: "Sessioni oggi", val: "4 programmate" },
            { label: "Video assegnati", val: "Accesso attivo" },
            { label: "Note operative", val: "Solo proprie" },
          ];

    return (
      <div className="flex h-full flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
        <div className="w-full text-left">
          <p className="jv-label">Perimetro Operativo · RBAC</p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--jv-ink)]">
            Vista {role === "SEGRETERIA" ? "Segreteria" : "Tutor"}
          </h2>
        </div>

        <div className="relative flex h-[220px] w-[220px] flex-col items-center justify-center rounded-full border border-dashed border-[var(--jv-border-strong)] bg-[var(--jv-inset)] p-6">
          <ShieldAlert className="h-7 w-7 text-[var(--jv-amber)]" aria-hidden />
          <p className="mt-2 text-[13px] font-semibold text-[var(--jv-ink)]">
            Zero-Access Finanza
          </p>
          <p className="mt-1 text-[11.5px] leading-snug text-[var(--jv-text-dim)]">
            Saldi, consolidato e margini sono esclusi lato server per il ruolo{" "}
            <strong className="text-[var(--jv-ink)]">{role}</strong>.
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-2">
          {items.map((it) => (
            <div
              key={it.label}
              className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-2 text-left"
            >
              <p className="text-[10.5px] text-[var(--jv-text-faint)]">{it.label}</p>
              <p className="mt-0.5 text-[11.5px] font-semibold text-[var(--jv-ink)]">{it.val}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const cx = 160;
  const cy = 160;
  const innerR = 58;
  const minOuterR = 96;
  const maxOuterR = 138;
  const tickAngles = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <div className="flex h-full flex-col items-center justify-between gap-3 rounded-2xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div className="flex w-full items-start justify-between gap-2">
        <div>
          <p className="jv-label">Distribuzione Cassa · 4 Perimetri</p>
          <h2 className="mt-0.5 text-[15px] font-semibold text-[var(--jv-ink)]">
            {selectedEntity === "TUTTI" ? "Visione Consolidata" : activeEntityObj.label}
          </h2>
        </div>
        {selectedEntity !== "TUTTI" && (
          <button
            type="button"
            onClick={() => onSelectEntity("TUTTI")}
            className="rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] font-medium text-[var(--jv-cobalt)] transition-colors hover:border-[var(--jv-cobalt)]"
          >
            Tutti
          </button>
        )}
      </div>

      {/* Quadrante SVG a petali (stile 03 + ghiera graduata 02/07) */}
      <div className="relative flex w-full max-w-[300px] items-center justify-center">
        <svg
          viewBox="0 0 320 320"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Distribuzione cassa sui 4 perimetri"
        >
          <defs>
            <radialGradient id="v3DialGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--jv-cobalt)" stopOpacity={isDark ? 0.1 : 0.06} />
              <stop offset="70%" stopColor="var(--jv-cobalt)" stopOpacity={0.02} />
              <stop offset="100%" stopColor="var(--jv-cobalt)" stopOpacity={0} />
            </radialGradient>
          </defs>

          <circle cx={cx} cy={cy} r={146} fill="url(#v3DialGlow)" />
          <circle
            cx={cx}
            cy={cy}
            r={146}
            fill="none"
            stroke="var(--jv-border)"
            strokeWidth={1}
          />
          <circle
            cx={cx}
            cy={cy}
            r={74}
            fill="none"
            stroke="var(--jv-border)"
            strokeDasharray="2 4"
            strokeWidth={1}
          />

          {tickAngles.map((deg) => {
            const major = deg % 90 === 0;
            const pA = polarToCartesian(cx, cy, major ? 142 : 145, deg);
            const pB = polarToCartesian(cx, cy, 150, deg);
            return (
              <line
                key={deg}
                x1={pA.x.toFixed(2)}
                y1={pA.y.toFixed(2)}
                x2={pB.x.toFixed(2)}
                y2={pB.y.toFixed(2)}
                stroke={major ? "var(--jv-text-faint)" : "var(--jv-border)"}
                strokeWidth={major ? 1.5 : 1}
              />
            );
          })}

          {/* 4 Petali interattivi */}
          {PETAL_SPECS.map((spec) => {
            const ent = perimeters.find((e) => e.id === spec.entityId);
            if (!ent) return null;
            const ratio = Math.sqrt(ent.balance / maxBalance);
            const outerR = minOuterR + ratio * (maxOuterR - minOuterR);
            const isSelected = selectedEntity === ent.id;
            const isDimmed = selectedEntity !== "TUTTI" && !isSelected;
            const d = petalPath(cx, cy, innerR, outerR, spec.startDeg, spec.endDeg);
            const petalColor =
              ent.id === "PIVA_TITOLARE" && isDark ? "#60A5FA" : ent.color;

            return (
              <g
                key={ent.id}
                onClick={() =>
                  onSelectEntity(isSelected ? "TUTTI" : ent.id)
                }
                className="cursor-pointer transition-all duration-200 hover:brightness-110"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
              >
                <path
                  d={d}
                  fill={petalColor}
                  fillOpacity={isSelected ? 0.34 : 0.18}
                  stroke={petalColor}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
                <text
                  x={spec.labelX}
                  y={spec.labelY - 5}
                  textAnchor="middle"
                  className="fill-[var(--jv-ink)] text-[11px] font-semibold"
                >
                  {ent.short}
                </text>
                <text
                  x={spec.labelX}
                  y={spec.labelY + 10}
                  textAnchor="middle"
                  suppressHydrationWarning
                  className="jv-num fill-[var(--jv-text-dim)] text-[10.5px] font-medium"
                >
                  {fmtEURCompact(ent.balance)}
                </text>
              </g>
            );
          })}

          {/* Nucleo centrale cliccabile per reset */}
          <g
            onClick={() => onSelectEntity("TUTTI")}
            className="cursor-pointer"
          >
            <circle
              cx={cx}
              cy={cy}
              r={innerR - 5}
              fill="var(--jv-surface)"
              stroke={
                selectedEntity === "TUTTI"
                  ? "var(--jv-cobalt)"
                  : "var(--jv-border-strong)"
              }
              strokeWidth={selectedEntity === "TUTTI" ? 2 : 1.2}
            />
            <text
              x={cx}
              y={cy - 12}
              textAnchor="middle"
              className="fill-[var(--jv-text-faint)] text-[9.5px] font-semibold uppercase tracking-wider"
            >
              {selectedEntity === "TUTTI" ? "Consolidato" : activeEntityObj.short}
            </text>
            <text
              x={cx}
              y={cy + 7}
              textAnchor="middle"
              suppressHydrationWarning
              className="jv-num fill-[var(--jv-ink)] text-[14px] font-bold"
            >
              {fmtEUR(activeEntityObj.balance)}
            </text>
            <text
              x={cx}
              y={cy + 23}
              textAnchor="middle"
              className="fill-[var(--jv-cobalt)] text-[9px] font-medium"
            >
              {selectedEntity === "TUTTI" ? "Filtra perimetro" : "Reset · Tutti"}
            </text>
          </g>
        </svg>
      </div>

      {/* Pillole accessibili con quota percentuale */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectEntity("TUTTI")}
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
            selectedEntity === "TUTTI"
              ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_15%,transparent)] text-[var(--jv-cobalt)]"
              : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
          )}
        >
          Tutti
        </button>
        {perimeters.map((ent) => {
          const active = selectedEntity === ent.id;
          const pct = Math.round((ent.balance / totalBalance) * 100);
          return (
            <button
              key={ent.id}
              type="button"
              onClick={() => onSelectEntity(active ? "TUTTI" : ent.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                active
                  ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_15%,transparent)] text-[var(--jv-ink)]"
                  : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    ent.id === "PIVA_TITOLARE" && isDark ? "#60A5FA" : ent.color,
                }}
                aria-hidden
              />
              <span>{ent.short}</span>
              <span className="jv-num text-[10px] text-[var(--jv-text-faint)]">{pct}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
