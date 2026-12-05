"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronUp, EyeOff, FlaskConical, LayoutGrid, Sparkles } from "lucide-react";
import { STATUS_META, UI_PROPOSALS } from "@/lib/prove/registry";
import { cn } from "@/lib/utils";

const STORAGE_HIDDEN_KEY = "jarvis-lab-switcher-hidden";

export function LabSwitcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  const isDemoModeParam = searchParams.get("demo") === "1";

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(STORAGE_HIDDEN_KEY) === "1") {
        setHidden(true);
      }
    } catch {
      // ignora errori storage
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setHidden((prev) => {
          const next = !prev;
          try {
            window.sessionStorage.setItem(STORAGE_HIDDEN_KEY, next ? "1" : "0");
          } catch {
            // ignora
          }
          return next;
        });
        return;
      }
      if (e.altKey && !e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setHidden(false);
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (isDemoModeParam || hidden) {
    return null;
  }

  const activeProposal = UI_PROPOSALS.find((p) =>
    p.href === "/" ? pathname === "/" : pathname?.startsWith(p.href),
  );
  const isHub = pathname === "/prove";

  const hideForDemo = () => {
    setOpen(false);
    setHidden(true);
    try {
      window.sessionStorage.setItem(STORAGE_HIDDEN_KEY, "1");
    } catch {
      // ignora
    }
  };

  return (
    <div className="fixed bottom-16 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="Selettore Laboratorio UI"
          className="w-[300px] rounded-xl border border-[var(--jv-border)] bg-[var(--jv-surface)] p-2.5 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between border-b border-[var(--jv-border)] pb-2">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
              <FlaskConical className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
              <span>Laboratorio UI · Demo 14/12</span>
            </div>
            <span className="jv-num rounded bg-[var(--jv-inset)] px-1.5 py-0.5 text-[10px] text-[var(--jv-text-dim)]">
              Alt+P
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <Link
              href="/prove"
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-colors",
                isHub
                  ? "bg-[color-mix(in_oklab,var(--jv-cobalt)_10%,transparent)] text-[var(--jv-cobalt)]"
                  : "text-[var(--jv-ink)] hover:bg-[var(--jv-inset)]",
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>Hub Prove &amp; Valutazione</span>
            </Link>

            <div className="my-1 border-t border-[var(--jv-border)]" />

            {UI_PROPOSALS.map((p) => {
              const active = activeProposal?.id === p.id;
              const status = STATUS_META[p.status];
              return (
                <Link
                  key={p.id}
                  href={p.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors",
                    active
                      ? "bg-[color-mix(in_oklab,var(--jv-cobalt)_10%,transparent)]"
                      : "hover:bg-[var(--jv-inset)]",
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="jv-num rounded border border-[var(--jv-border)] bg-[var(--jv-panel-2)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jv-ink)]">
                        {p.code}
                      </span>
                      <span
                        className={cn(
                          "truncate text-[12.5px] font-medium",
                          active ? "text-[var(--jv-cobalt)]" : "text-[var(--jv-ink)]",
                        )}
                      >
                        {p.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--jv-text-dim)]">
                      {p.author}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-medium",
                      status.badgeClass,
                    )}
                  >
                    {status.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-2 border-t border-[var(--jv-border)] pt-2">
            <button
              type="button"
              onClick={hideForDemo}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[11.5px] text-[var(--jv-text-dim)] transition-colors hover:bg-[var(--jv-inset)] hover:text-[var(--jv-ink)]"
            >
              <span className="flex items-center gap-1.5">
                <EyeOff className="h-3.5 w-3.5" aria-hidden />
                Nascondi barra (Modalità Demo)
              </span>
              <span className="jv-num text-[10px] text-[var(--jv-text-faint)]">Alt+Shift+P</span>
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-[var(--jv-border)] bg-[var(--jv-surface)]/95 px-3 py-1.5 text-[12px] font-medium text-[var(--jv-ink)] shadow-md backdrop-blur transition-colors hover:border-[var(--jv-cobalt)]/50 hover:text-[var(--jv-cobalt)]"
      >
        <Sparkles className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
        <span>
          {isHub
            ? "Hub Prove"
            : activeProposal
              ? `${activeProposal.code} · ${activeProposal.author}`
              : "Lab Prove"}
        </span>
        <ChevronUp
          className={cn("h-3.5 w-3.5 text-[var(--jv-text-dim)] transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
    </div>
  );
}
