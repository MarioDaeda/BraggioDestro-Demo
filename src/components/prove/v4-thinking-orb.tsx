"use client";

import { cn } from "@/lib/utils";

export type OrbState = "idle" | "composing" | "working" | "done";

export interface V4ThinkingOrbProps {
  state: OrbState;
  size?: number;
  className?: string;
}

const STATE_LABEL: Record<OrbState, string> = {
  idle: "Pronto",
  composing: "In attesa conferma",
  working: "Agente attivo",
  done: "Archiviato",
};

export function orbStateLabel(state: OrbState): string {
  return STATE_LABEL[state];
}

export function V4ThinkingOrb({
  state,
  size = 44,
  className,
}: V4ThinkingOrbProps) {
  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      aria-label={`Stato agente: ${STATE_LABEL[state]}`}
    >
      <svg
        viewBox="0 0 48 48"
        className="h-full w-full overflow-visible"
        aria-hidden
      >
        {/* Anello esterno reattivo allo stato */}
        {state === "idle" && (
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="var(--jv-cobalt)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        )}

        {state === "composing" && (
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="var(--jv-amber)"
            strokeWidth="1.75"
            strokeDasharray="6 4"
            className="origin-center animate-[spin_8s_linear_infinite]"
          />
        )}

        {state === "working" && (
          <>
            <circle
              cx="24"
              cy="24"
              r="21"
              fill="none"
              stroke="var(--jv-cobalt)"
              strokeWidth="1.75"
              strokeDasharray="18 10"
              strokeLinecap="round"
              className="origin-center animate-[spin_2.2s_linear_infinite]"
            />
            <circle
              cx="24"
              cy="24"
              r="15.5"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.75"
              strokeWidth="1.25"
              strokeDasharray="10 12"
              strokeLinecap="round"
              className="origin-center animate-[spin_3.2s_linear_infinite_reverse]"
            />
          </>
        )}

        {state === "done" && (
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
          />
        )}

        {/* Nucleo centrale */}
        <circle
          cx="24"
          cy="24"
          r={state === "working" ? "9" : "8"}
          fill={
            state === "composing"
              ? "var(--jv-amber)"
              : state === "done"
                ? "#10B981"
                : "var(--jv-cobalt)"
          }
          fillOpacity={state === "idle" ? 0.25 : 0.35}
          stroke={
            state === "composing"
              ? "var(--jv-amber)"
              : state === "done"
                ? "#10B981"
                : "var(--jv-cobalt)"
          }
          strokeWidth="1.5"
          className={cn(state === "working" && "animate-pulse")}
        />
        <circle
          cx="24"
          cy="24"
          r="3"
          fill={
            state === "composing"
              ? "var(--jv-amber)"
              : state === "done"
                ? "#10B981"
                : "var(--jv-cobalt)"
          }
        />
      </svg>
    </div>
  );
}
