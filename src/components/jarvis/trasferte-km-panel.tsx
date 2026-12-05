"use client";

import { useMemo, useState } from "react";
import {
  Camera,
  Car,
  Check,
  Filter,
  MapPin,
  Plus,
  Route,
  Search,
  Sparkles,
} from "lucide-react";
import {
  calcolaTotaliTrasferte,
  KM_INTERNI_PER_GIORNO,
  TARIFFA_KM_ACI,
  TRASFERTE_2026,
  type TrasfertaRow,
} from "@/lib/jarvis/trasferte-2026";
import { fmtEUR, fmtNum } from "@/lib/jarvis/format";
import { cn } from "@/lib/utils";

type FilterMode = "tutte" | "evento" | "spese" | "escluse";

export function TrasferteKmPanel() {
  const [rows, setRows] = useState<TrasfertaRow[]>(TRASFERTE_2026);
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("tutte");
  const [showAll, setShowAll] = useState(false);
  const [telegramOpen, setTelegramOpen] = useState(false);

  /* Form nuova trasferta da foto Telegram */
  const [tgDate, setTgDate] = useState("05/12");
  const [tgFrom, setTgFrom] = useState("Rimini Sud");
  const [tgTo, setTgTo] = useState("Bologna S.Lazzaro");
  const [tgKm, setTgKm] = useState("119");
  const [tgGiorni, setTgGiorni] = useState("1");
  const [tgPedaggio, setTgPedaggio] = useState("8.90");
  const [tgSpese, setTgSpese] = useState("0");
  const [tgEvento, setTgEvento] = useState("Foto ricevuta Telegram (A14)");

  const totals = useMemo(() => calcolaTotaliTrasferte(rows), [rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filterMode === "evento" && !r.evento) return false;
      if (filterMode === "spese" && r.pedaggio + r.cibo + r.alloggio + r.extra <= 0) {
        return false;
      }
      if (filterMode === "escluse" && !r.esclusaKm) return false;
      if (!q) return true;
      const hay = `${r.partenzaData} ${r.cittaPartenza} ${r.cittaArrivo} ${r.evento} ${r.who}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rows, query, filterMode]);

  const displayedRows = showAll ? filteredRows : filteredRows.slice(0, 18);

  const parsedKm = Math.max(0, Number(tgKm.replace(",", ".")) || 0);
  const parsedGiorni = Math.max(0, Number(tgGiorni.replace(",", ".")) || 0);
  const parsedInterni = parsedGiorni * KM_INTERNI_PER_GIORNO;
  const parsedPedaggio = Math.max(0, Number(tgPedaggio.replace(",", ".")) || 0);
  const parsedSpese = Math.max(0, Number(tgSpese.replace(",", ".")) || 0);
  const previewRimborso =
    Math.round(((parsedKm + parsedInterni) * TARIFFA_KM_ACI + parsedPedaggio + parsedSpese) * 100) / 100;

  const handleAddTelegram = (e: React.FormEvent) => {
    e.preventDefault();
    const newRow: TrasfertaRow = {
      id: `TG-${Date.now()}`,
      rowNum: rows.length + 4,
      who: "LUCA",
      partenzaData: tgDate || "05/12",
      arrivoData: tgDate || "05/12",
      cittaPartenza: tgFrom.trim() || "Rimini Sud",
      cittaArrivo: tgTo.trim() || "Destinazione",
      kmMaps: parsedKm,
      kmInterni: parsedInterni,
      giorniTrasferta: parsedGiorni,
      pedaggio: parsedPedaggio,
      cibo: parsedSpese,
      alloggio: 0,
      extra: 0,
      evento: tgEvento.trim() || "Inserito da foto Telegram",
      esclusaKm: false,
      source: "telegram-photo",
    };
    setRows((prev) => [newRow, ...prev]);
    setTelegramOpen(false);
  };

  return (
    <div className="mt-6 border-t border-[var(--jv-border)] pt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[var(--jv-ink)]">
            <Car className="h-4 w-4 text-[var(--jv-cobalt)]" aria-hidden />
            <span>Rimborsi Chilometrici 2026 (Tariffa ACI 0,608755 €/km)</span>
          </h3>
          <p className="jv-label mt-0.5">
            {rows.length} tratte caricate dal foglio trasferte · +15 km interni per giornata · esclude noleggio riga 9 e GSL
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTelegramOpen((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors",
            telegramOpen
              ? "border-[var(--jv-cobalt)] bg-[var(--jv-cobalt)] text-white"
              : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]/60 hover:text-[var(--jv-cobalt)]",
          )}
        >
          <Camera className="h-3.5 w-3.5" aria-hidden />
          <span>Nuova trasferta da foto Telegram</span>
        </button>
      </div>

      {/* 4 KPI Strip */}
      <div className="mb-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
          <p className="text-[11px] text-[var(--jv-text-faint)]">Rimborso KM maturato</p>
          <p className="jv-num mt-0.5 text-[17px] font-bold text-[var(--jv-cobalt)]">
            {fmtEUR(totals.rimborsoKm)}
          </p>
          <p className="jv-num mt-0.5 text-[10.5px] text-[var(--jv-text-dim)]">
            Totale con spese: {fmtEUR(totals.totaleComplessivo)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
          <p className="text-[11px] text-[var(--jv-text-faint)]">KM Totali conteggiati</p>
          <p className="jv-num mt-0.5 text-[17px] font-bold text-[var(--jv-ink)]">
            {fmtNum(totals.kmTotali)} km
          </p>
          <p className="jv-num mt-0.5 text-[10.5px] text-[var(--jv-text-dim)]">
            {fmtNum(totals.kmMapsNetti)} Maps + {fmtNum(totals.kmInterni)} interni
          </p>
        </div>

        <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
          <p className="text-[11px] text-[var(--jv-text-faint)]">Pedaggi autostradali</p>
          <p className="jv-num mt-0.5 text-[17px] font-bold text-[var(--jv-ink)]">
            {fmtEUR(totals.pedaggi)}
          </p>
          <p className="mt-0.5 text-[10.5px] text-[var(--jv-text-dim)]">Da caselli Telepass/ricevute</p>
        </div>

        <div className="rounded-xl border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-2.5">
          <p className="text-[11px] text-[var(--jv-text-faint)]">Cibo, Alloggio &amp; Extra</p>
          <p className="jv-num mt-0.5 text-[17px] font-bold text-[var(--jv-ink)]">
            {fmtEUR(totals.speseVive)}
          </p>
          <p className="mt-0.5 text-[10.5px] text-[var(--jv-text-dim)]">Spese vive documentate</p>
        </div>
      </div>

      {/* Box inserimento da foto Telegram */}
      {telegramOpen && (
        <form
          onSubmit={handleAddTelegram}
          className="mb-4 rounded-xl border border-[color-mix(in_oklab,var(--jv-cobalt)_45%,transparent)] bg-[color-mix(in_oklab,var(--jv-cobalt)_7%,transparent)] p-3.5"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--jv-ink)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--jv-cobalt)]" aria-hidden />
              Acquisizione foto ricevuta Telegram → calcolo automatico ACI + 15 km interni
            </span>
            <span className="jv-num rounded-full bg-[var(--jv-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--jv-cobalt)]">
              Anteprima riga: {fmtEUR(previewRimborso)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Data
              <input
                type="text"
                value={tgDate}
                onChange={(e) => setTgDate(e.target.value)}
                className="jv-num mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Partenza
              <input
                type="text"
                value={tgFrom}
                onChange={(e) => setTgFrom(e.target.value)}
                className="mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Arrivo
              <input
                type="text"
                value={tgTo}
                onChange={(e) => setTgTo(e.target.value)}
                className="mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              KM Google Maps
              <input
                type="text"
                value={tgKm}
                onChange={(e) => setTgKm(e.target.value)}
                className="jv-num mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Giorni (+{parsedInterni} km int.)
              <input
                type="text"
                value={tgGiorni}
                onChange={(e) => setTgGiorni(e.target.value)}
                className="jv-num mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Pedaggio (€)
              <input
                type="text"
                value={tgPedaggio}
                onChange={(e) => setTgPedaggio(e.target.value)}
                className="jv-num mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Cibo / Extra (€)
              <input
                type="text"
                value={tgSpese}
                onChange={(e) => setTgSpese(e.target.value)}
                className="jv-num mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
            <label className="text-[11px] text-[var(--jv-text-dim)]">
              Nota / Evento
              <input
                type="text"
                value={tgEvento}
                onChange={(e) => setTgEvento(e.target.value)}
                className="mt-1 h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-2.5 text-[12px] text-[var(--jv-ink)]"
              />
            </label>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTelegramOpen(false)}
              className="rounded-lg border border-[var(--jv-border)] bg-[var(--jv-surface)] px-3 py-1.5 text-[12px] text-[var(--jv-text-dim)]"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--jv-cobalt)] px-3.5 py-1.5 text-[12px] font-semibold text-white"
            >
              <Check className="h-3.5 w-3.5" aria-hidden />
              <span>Conferma &amp; Inserisci</span>
            </button>
          </div>
        </form>
      )}

      {/* Barra ricerca e filtri */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--jv-text-faint)]"
            aria-hidden
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca città, data (es. 13/02), evento…"
            className="h-8 w-full rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] pl-8 pr-3 text-[12px] text-[var(--jv-ink)] outline-none focus:border-[var(--jv-cobalt)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-[var(--jv-text-faint)]" aria-hidden />
          {(
            [
              { id: "tutte", label: `Tutte (${rows.length})` },
              { id: "evento", label: "Con evento" },
              { id: "spese", label: "Con pedaggi/spese" },
              { id: "escluse", label: "Escluse KM" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                filterMode === f.id
                  ? "border-[var(--jv-cobalt)] bg-[color-mix(in_oklab,var(--jv-cobalt)_14%,transparent)] text-[var(--jv-cobalt)]"
                  : "border-[var(--jv-border)] bg-[var(--jv-inset)] text-[var(--jv-text-dim)] hover:text-[var(--jv-ink)]",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabella tratte */}
      <div className="overflow-x-auto rounded-xl border border-[var(--jv-border)]">
        <table className="w-full min-w-[680px] border-collapse text-left text-[12px]">
          <thead className="bg-[var(--jv-inset)] text-[11px] text-[var(--jv-text-dim)]">
            <tr className="border-b border-[var(--jv-border)]">
              <th className="px-3 py-2 font-semibold">Data</th>
              <th className="px-3 py-2 font-semibold">Tratta (Partenza → Arrivo)</th>
              <th className="px-3 py-2 text-right font-semibold">KM Maps</th>
              <th className="px-3 py-2 text-right font-semibold">KM Int.</th>
              <th className="px-3 py-2 text-right font-semibold">Pedaggio</th>
              <th className="px-3 py-2 text-right font-semibold">Spese</th>
              <th className="px-3 py-2 text-right font-semibold">Valore KM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--jv-border)]">
            {displayedRows.map((r) => {
              const kmEff = (r.esclusaKm ? 0 : r.kmMaps) + (r.who === "LUCA" ? r.kmInterni : 0);
              const valoreKm = Math.round(kmEff * TARIFFA_KM_ACI * 100) / 100;
              const spese = r.cibo + r.alloggio + r.extra;
              return (
                <tr key={r.id} className="hover:bg-[var(--jv-inset)]/60">
                  <td className="jv-num whitespace-nowrap px-3 py-2 text-[var(--jv-text-dim)]">
                    {r.partenzaData || "—"}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <MapPin className="h-3 w-3 shrink-0 text-[var(--jv-cobalt)]" aria-hidden />
                      <span className="font-medium text-[var(--jv-ink)]">
                        {r.cittaPartenza} → {r.cittaArrivo}
                      </span>
                      {r.source === "telegram-photo" && (
                        <span className="rounded bg-[color-mix(in_oklab,var(--jv-cobalt)_15%,transparent)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jv-cobalt)]">
                          Telegram
                        </span>
                      )}
                      {r.esclusaKm && (
                        <span className="rounded bg-[var(--jv-orange-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jv-amber-ink)]">
                          {r.who !== "LUCA" ? r.who : "Esclusa KM"}
                        </span>
                      )}
                    </div>
                    {r.evento && (
                      <p className="mt-0.5 text-[11px] text-[var(--jv-text-dim)]">{r.evento}</p>
                    )}
                  </td>
                  <td className="jv-num whitespace-nowrap px-3 py-2 text-right text-[var(--jv-ink)]">
                    {fmtNum(r.kmMaps)}
                  </td>
                  <td className="jv-num whitespace-nowrap px-3 py-2 text-right text-[var(--jv-text-dim)]">
                    {r.kmInterni > 0 ? `+${fmtNum(r.kmInterni)}` : "—"}
                  </td>
                  <td className="jv-num whitespace-nowrap px-3 py-2 text-right text-[var(--jv-ink)]">
                    {r.pedaggio > 0 ? fmtEUR(r.pedaggio) : "—"}
                  </td>
                  <td className="jv-num whitespace-nowrap px-3 py-2 text-right text-[var(--jv-ink)]">
                    {spese > 0 ? fmtEUR(spese) : "—"}
                  </td>
                  <td className="jv-num whitespace-nowrap px-3 py-2 text-right font-semibold text-[var(--jv-cobalt)]">
                    {valoreKm > 0 ? fmtEUR(valoreKm) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filteredRows.length > 18 && (
        <div className="mt-3 flex items-center justify-between text-[11.5px] text-[var(--jv-text-dim)]">
          <span>
            Visualizzate {displayedRows.length} di {filteredRows.length} tratte
          </span>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--jv-border)] bg-[var(--jv-inset)] px-3 py-1 font-medium text-[var(--jv-ink)] hover:border-[var(--jv-cobalt)]"
          >
            <Route className="h-3.5 w-3.5" aria-hidden />
            <span>{showAll ? "Mostra meno" : `Mostra tutte (${filteredRows.length})`}</span>
          </button>
        </div>
      )}
    </div>
  );
}
