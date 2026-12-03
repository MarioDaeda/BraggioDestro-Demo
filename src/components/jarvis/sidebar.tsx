"use client";

import { motion } from "motion/react";
import { useState } from "react";
import {
  CalendarClock,
  ChevronsLeft,
  ChevronsRight,
  Film,
  LayoutDashboard,
  MonitorDot,
  Settings,
  Users,
  Wallet,
  Video,
  ShieldCheck,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { NAV_GROUPS } from "@/lib/jarvis/data";
import { cn } from "@/lib/utils";
import { staggerContainer, staggerItem } from "./motion-primitives";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  home: LayoutDashboard,
  finanza: Wallet,
  scadenze: CalendarClock,
  riunioni: Video,
  postazioni: MonitorDot,
  video: Film,
  crm: Users,
  impostazioni: Settings,
};

export interface SidebarProps {
  active: string;
  onSelect: (id: string) => void;
}

/* ── Barra laterale compattabile ─────────────────────────────────────────
   Larghezza animata con Motion (236px ↔ 68px): in modalità compatta restano
   solo le icone (con tooltip) così la scena orbitale guadagna spazio senza
   perdere la sincronizzazione con i settori degli anelli. */
export function Sidebar({ active, onSelect }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 236 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="hidden shrink-0 flex-col overflow-hidden border-r border-[var(--jv-border)] bg-[var(--sidebar)] md:flex"
      aria-label="Navigazione principale"
      data-collapsed={collapsed}
    >
      {/* Marca + toggle compattazione */}
      <div
        className={cn(
          "flex items-center gap-3 border-b border-[var(--jv-border)] pb-4 pt-5",
          collapsed ? "justify-center px-2" : "px-5",
        )}
      >
        <motion.img
          src="/core-mark.svg"
          alt=""
          width={38}
          height={38}
          className="shrink-0 rounded-lg"
          animate={false}
        />
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: 0.08 }}
            className="min-w-0 leading-tight"
          >
            <p className="font-display text-[15px] font-bold tracking-[0.22em] text-[#B0CEE2]">JARVIS</p>
            <p className="jv-label mt-0.5 whitespace-nowrap">Piattaforma di controllo</p>
          </motion.div>
        )}
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Compatta la barra laterale"
            title="Compatta la barra laterale"
            className="ml-auto shrink-0 rounded-md p-1.5 text-[var(--jv-text-faint)] outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--jv-steel)_20%,transparent)] hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <ChevronsLeft className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      {/* Pulsante di espansione (visibile solo da compatti) */}
      {collapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Espandi la barra laterale"
            title="Espandi la barra laterale"
            className="rounded-md p-1.5 text-[var(--jv-text-faint)] outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--jv-steel)_20%,transparent)] hover:text-[#B0CEE2] focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70"
          >
            <ChevronsRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}

      {/* Navigazione: 7 macro-voci in 3 blocchi semantici */}
      <motion.nav
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-5">
            {!collapsed && (
              <motion.p variants={staggerItem} className="jv-label whitespace-nowrap px-2 pb-2">
                {group.title}
              </motion.p>
            )}
            {collapsed && <div className="mx-2 mb-2 h-px bg-[var(--jv-border)]" aria-hidden />}
            <motion.ul variants={staggerItem} className="space-y-1">
              {group.items.map((item) => {
                const Icon = ICONS[item.id] ?? LayoutDashboard;
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex w-full items-center gap-2.5 rounded-md text-[13.5px] outline-none transition-colors duration-200",
                        collapsed ? "justify-center px-2 py-2.5" : "px-2.5 py-2",
                        "focus-visible:ring-2 focus-visible:ring-[#B0CEE2]/70",
                        isActive
                          ? "bg-[color-mix(in_oklab,var(--jv-steel)_28%,transparent)] text-[#B0CEE2]"
                          : "text-[var(--jv-text-dim)] hover:bg-[color-mix(in_oklab,var(--jv-steel)_16%,transparent)] hover:text-[#B0CEE2]",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-rail"
                          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[#E95D2C]"
                          transition={{ type: "spring", stiffness: 480, damping: 34 }}
                        />
                      )}
                      <Icon className="h-[17px] w-[17px] shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 whitespace-nowrap text-left">{item.label}</span>
                          {item.badge && (
                            <span
                              className={cn(
                                "jv-num rounded-full px-1.5 py-px text-[10.5px] leading-4",
                                item.badgeTone === "attenzione"
                                  ? "bg-[var(--jv-orange-soft)] text-[#E95D2C]"
                                  : "bg-[color-mix(in_oklab,var(--jv-steel)_35%,transparent)] text-[var(--jv-text-dim)]",
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                      {collapsed && item.badge && item.badgeTone === "attenzione" && (
                        <span
                          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#E95D2C]"
                          aria-hidden
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          </div>
        ))}
      </motion.nav>

      {/* Utente e ruolo (Owner: accesso totale, Sezione 2.2 SRS) */}
      <div className={cn("border-t border-[var(--jv-border)] p-3", collapsed && "px-2")}>
        {collapsed ? (
          <div
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--jv-ice)_18%,transparent)] font-display text-[13px] font-bold text-[#B0CEE2]"
            title="Mario Rossi · Titolare · Owner"
          >
            MR
          </div>
        ) : (
          <>
            <div className="jv-corners relative flex items-center gap-3 rounded-md border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--jv-ice)_18%,transparent)] font-display text-[13px] font-bold text-[#B0CEE2]">
                MR
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[13px] font-medium text-[#B0CEE2]">Mario Rossi</p>
                <p className="jv-label mt-0.5 flex items-center gap-1 whitespace-nowrap">
                  <ShieldCheck className="h-3 w-3 shrink-0 text-[#E95D2C]" aria-hidden />
                  Titolare · Owner
                </p>
              </div>
            </div>
            <p className="jv-label mt-2 px-1 leading-relaxed">
              Dati su hardware cliente · Nessuna porta aperta
            </p>
          </>
        )}
      </div>
    </motion.aside>
  );
}

/* ── Navigazione mobile (drawer) ────────────────────────────────────── */

export function MobileSidebar({
  open,
  onOpenChange,
  active,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[280px] border-[var(--jv-border)] bg-[var(--sidebar)] p-0">
        <SheetHeader className="flex flex-row items-center gap-3 border-b border-[var(--jv-border)] px-5 pb-4 pt-5">
          <img src="/core-mark.svg" alt="" width={34} height={34} className="rounded-lg" />
          <SheetTitle className="font-display text-[15px] font-bold tracking-[0.22em] text-[#B0CEE2]">
            JARVIS
          </SheetTitle>
          <SheetDescription className="sr-only">Navigazione principale</SheetDescription>
        </SheetHeader>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navigazione principale (mobile)">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="mb-5">
              <p className="jv-label px-2 pb-2">{group.title}</p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = ICONS[item.id] ?? LayoutDashboard;
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(item.id);
                          onOpenChange(false);
                        }}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] outline-none transition-colors",
                          isActive
                            ? "bg-[color-mix(in_oklab,var(--jv-steel)_28%,transparent)] text-[#B0CEE2]"
                            : "text-[var(--jv-text-dim)] hover:bg-[color-mix(in_oklab,var(--jv-steel)_16%,transparent)] hover:text-[#B0CEE2]",
                        )}
                      >
                        <Icon className="h-[17px] w-[17px] shrink-0" />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.badge && (
                          <span
                            className={cn(
                              "jv-num rounded-full px-1.5 py-px text-[10.5px] leading-4",
                              item.badgeTone === "attenzione"
                                ? "bg-[var(--jv-orange-soft)] text-[#E95D2C]"
                                : "bg-[color-mix(in_oklab,var(--jv-steel)_35%,transparent)] text-[var(--jv-text-dim)]",
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
