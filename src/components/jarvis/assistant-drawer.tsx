"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  CircleCheck,
  Link2,
  Mic,
  MicOff,
  SendHorizontal,
  X,
} from "lucide-react";
import { ASSISTANT_THREAD, QUICK_PROMPTS, type AssistantMessage } from "@/lib/jarvis/data";
import { useToast } from "@/hooks/use-toast";
import { Typewriter } from "./motion-primitives";
import { cn } from "@/lib/utils";

/*
  Drawer assistente (guida P0 della ricerca): cassetto laterale persistente con
  chat testo/voce, "contratto di esecuzione" per ogni azione proposta
  (scheda prima → dopo con conferma manuale, RF-5.6.5) e fonte sotto ogni
  risposta numerica (RF-5.6.3). Solo per l'Owner (RF-5.6.1).
*/

const CANNED_REPLY: Omit<AssistantMessage, "id" | "time"> = {
  role: "jarvis",
  text: "In questo mockup la risposta è simulata. Nella piattaforma definitiva JARVIS risponde solo tramite le API consentite al tuo ruolo (RF-5.6.2) e riporta la fonte sotto ogni cifra, come nella scheda sopra.",
  fonte: "Regola SRS · RF-5.6.2, RF-5.6.3",
};

export interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  listening: boolean;
  onToggleListening: () => void;
  isWide: boolean;
}

function ContractCard({ msg }: { msg: AssistantMessage }) {
  const { toast } = useToast();
  const [state, setState] = useState<"pending" | "done" | "cancelled">("pending");
  const c = msg.contract!;

  if (state !== "pending") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "rounded-xl border p-3.5",
          state === "done"
            ? "border-[color-mix(in_oklab,var(--jv-ice)_40%,transparent)] bg-[color-mix(in_oklab,var(--jv-ice)_8%,transparent)]"
            : "border-[var(--jv-border)] bg-[var(--jv-inset)]",
        )}
      >
        <p className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jv-ink)]">
          <CircleCheck className="h-4 w-4 text-[var(--jv-ink)]" aria-hidden />
          {state === "done" ? "Azione eseguita" : "Azione annullata"}
        </p>
        <p className="mt-1 text-[12.5px] text-[var(--jv-text-dim)]">
          {state === "done"
            ? `${c.title} · promemoria inviato al tutor su Telegram (RF-2.2.2).`
            : `${c.title} · nessuna modifica applicata.`}
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="rounded-xl border border-[color-mix(in_oklab,var(--jv-orange)_50%,transparent)] bg-[color-mix(in_oklab,var(--jv-orange)_7%,transparent)] p-3.5"
    >
      <p className="jv-label !text-[var(--jv-amber-ink)]">Contratto di esecuzione · da confermare</p>
      <p className="mt-1.5 text-[13px] font-semibold text-[var(--jv-ink)]">{c.title}</p>
      <p className="mt-0.5 text-[11.5px] text-[var(--jv-text-dim)]">{c.summary}</p>

      <div className="mt-3 overflow-hidden rounded-lg border border-[var(--jv-border)]">
        {c.changes.map((ch) => (
          <div
            key={ch.field}
            className="flex items-center gap-2 border-b border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1.5 last:border-b-0"
          >
            <span className="jv-label w-[74px] shrink-0">{ch.field}</span>
            <span className="jv-num text-[11.5px] text-[var(--jv-text-faint)] line-through decoration-[var(--jv-amber-ink)]/60">
              {ch.before}
            </span>
            <ArrowRight className="h-3 w-3 shrink-0 text-[var(--jv-amber-ink)]" aria-hidden />
            <span className="jv-num text-[11.5px] font-semibold text-[var(--jv-ink)]">{ch.after}</span>
          </div>
        ))}
      </div>

      {c.note && <p className="mt-2.5 text-[11.5px] leading-relaxed text-[var(--jv-text-dim)]">{c.note}</p>}

      <div className="mt-3 flex gap-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setState("done");
            toast({
              title: "Spostamento confermato",
              description: "Piero Conti · 04/12/2026 17:00 · Aula 3. Promemoria Telegram inviato al tutor.",
            });
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg jv-btn-primary px-3 py-2 text-[12.5px] font-semibold outline-none transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt-bright)]/60 focus-visible:ring-offset-1"
        >
          <BadgeCheck className="h-4 w-4" aria-hidden /> Conferma
        </motion.button>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setState("cancelled");
            toast({ title: "Azione annullata", description: "Nessuna modifica è stata applicata." });
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--jv-border-strong)] bg-transparent px-3 py-2 text-[12.5px] font-semibold text-[var(--jv-text-dim)] outline-none transition-colors hover:text-[var(--jv-cobalt)] focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt)]/70"
        >
          <Ban className="h-4 w-4" aria-hidden /> Annulla
        </motion.button>
      </div>
      <p className="jv-label mt-2.5">Nessuna azione è eseguita senza conferma esplicita · RF-5.6.5</p>
    </motion.div>
  );
}

export function AssistantDrawer({ open, onClose, listening, onToggleListening, isWide }: AssistantDrawerProps) {
  const [thread, setThread] = useState<AssistantMessage[]>(ASSISTANT_THREAD);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [thread.length, open]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setThread((prev) => [
      ...prev,
      { id: `u-${prev.length}`, role: "user", text: t, time },
      { id: `j-${prev.length}`, ...CANNED_REPLY, time } as AssistantMessage,
    ]);
    setInput("");
  };

  const panel = (
    <motion.div
      initial={false}
      className="flex h-full w-full flex-col bg-[color-mix(in_oklab,var(--jv-bg)_94%,var(--jv-steel)_6%)]"
      aria-label="Assistente JARVIS"
    >
      {/* Intestazione */}
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-[var(--jv-border)] px-4">
        <div className="flex items-center gap-2.5">
          <img src="/core-mark.svg" alt="" width={30} height={30} className="rounded-md" />
          <div className="leading-tight">
            <p className="font-display text-[13.5px] font-bold tracking-[0.16em] text-[var(--jv-ink)]">JARVIS</p>
            <p className="jv-label mt-0.5 flex items-center gap-1">
              Assistente
              <span className="rounded bg-[var(--jv-ice-soft)] px-1 py-px !text-[8.5px] font-bold text-[var(--jv-cobalt)]">
                Solo Titolare
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleListening}
            aria-pressed={listening}
            aria-label={listening ? "Ferma l'ascolto vocale" : "Attiva l'ascolto vocale"}
            className={cn(
              "rounded-lg p-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt)]/70",
              listening
                ? "bg-[var(--jv-orange-soft)] text-[var(--jv-amber-ink)]"
                : "text-[var(--jv-text-dim)] hover:bg-[color-mix(in_oklab,var(--jv-cobalt)_6%,transparent)] hover:text-[var(--jv-cobalt)]",
            )}
          >
            {listening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi assistente"
            className="rounded-lg p-2 text-[var(--jv-text-dim)] outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--jv-cobalt)_6%,transparent)] hover:text-[var(--jv-cobalt)] focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt)]/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Thread */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {thread.map((m, i) => {
          const isNew = i >= thread.length - 2 && m.role === "jarvis" && i > ASSISTANT_THREAD.length - 1;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}
            >
              {m.role === "user" ? (
                <div className="max-w-[85%] rounded-xl rounded-br-sm border border-[color-mix(in_oklab,var(--jv-ice)_25%,transparent)] bg-[color-mix(in_oklab,var(--jv-ice)_9%,transparent)] px-3 py-2">
                  <p className="text-[12.5px] leading-relaxed text-[var(--jv-ink)]">{m.text}</p>
                  <p className="jv-label mt-1 text-right">{m.time}</p>
                </div>
              ) : m.role === "contract" ? (
                <div className="w-full max-w-full">
                  <ContractCard msg={m} />
                </div>
              ) : (
                <div className="max-w-[92%] rounded-xl rounded-bl-sm border border-[var(--jv-border)] bg-[var(--jv-panel-2)] px-3 py-2">
                  {isNew ? (
                    <Typewriter text={m.text!} className="text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]" />
                  ) : (
                    <p className="text-[12.5px] leading-relaxed text-[var(--jv-text-dim)]">{m.text}</p>
                  )}
                  {m.fonte && (
                    <p className="jv-label mt-1.5 flex items-center gap-1 border-t border-[var(--jv-border)] pt-1.5">
                      <Link2 className="h-3 w-3 text-[var(--jv-steel)]" aria-hidden /> Fonte: {m.fonte}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Suggerimenti rapidi */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          className="flex flex-wrap gap-1.5 pt-1"
        >
          {QUICK_PROMPTS.map((q) => (
            <motion.button
              key={q}
              type="button"
              variants={{
                hidden: { opacity: 0, y: 6 },
                show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => send(q)}
              className="rounded-full border border-[var(--jv-border)] bg-[var(--jv-inset)] px-2.5 py-1 text-[11px] text-[var(--jv-text-dim)] outline-none transition-colors hover:border-[var(--jv-border-strong)] hover:text-[var(--jv-cobalt)] focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt)]/70"
            >
              {q}
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="shrink-0 border-t border-[var(--jv-border)] p-3"
      >
        <div className="flex items-center gap-2 rounded-xl border border-[var(--jv-border-strong)] bg-[var(--jv-inset)] px-3 py-2 focus-within:border-[var(--jv-cobalt)]/60">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Scrivi in italiano a JARVIS…"
            aria-label="Messaggio per l'assistente"
            className="w-full bg-transparent text-[13px] text-[var(--jv-ink)] outline-none placeholder:text-[var(--jv-text-faint)]"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Invia messaggio"
            className="rounded-lg jv-btn-primary p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--jv-cobalt-bright)]/60"
          >
            <SendHorizontal className="h-4 w-4" />
          </motion.button>
        </div>
        <p className="jv-label mt-2 px-1">Voce e testo · azioni sempre con conferma · nessun consiglio fiscale</p>
      </form>
    </motion.div>
  );

  /* Desktop 2xl: pannello in flusso, larghezza animata a molla.
     Sotto 2xl: overlay scorrevole da destra. */
  if (isWide) {
    return (
      <motion.aside
        aria-hidden={!open}
        className="relative h-full shrink-0 overflow-hidden"
        animate={{ width: open ? 372 : 0, opacity: open ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 34 }}
      >
        <div className="h-full w-[372px] border-l border-[var(--jv-border)]">{panel}</div>
      </motion.aside>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[rgba(17,19,23,0.38)] backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 w-[min(400px,92vw)] border-l border-[var(--jv-border-strong)] shadow-2xl"
          >
            {panel}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
