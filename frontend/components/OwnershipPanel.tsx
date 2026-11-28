"use client";

import { useEffect, useState } from "react";
import { fetchOwnership } from "@/lib/api";
import { formatCompact, formatPercent, formatShare } from "@/lib/format";
import { OwnershipSnapshot } from "@/lib/types";
import InfoTooltip from "./ui/InfoTooltip";
import Skeleton from "./ui/Skeleton";

type Props = {
  symbol: string;
};

const HOLDERS_GRID = "grid-cols-[1fr_56px_64px] sm:grid-cols-[1fr_72px_56px_64px]";

function classifyTransaction(text: string | null): { label: string; style: string } {
  const t = (text ?? "").toLowerCase();
  if (t.startsWith("sale")) return { label: "Vendita", style: "bg-negative/15 text-negative" };
  if (t.startsWith("purchase") || t.startsWith("buy"))
    return { label: "Acquisto", style: "bg-positive/15 text-positive" };
  if (t.includes("gift")) return { label: "Donazione", style: "bg-faint/15 text-faint" };
  if (t.includes("option")) return { label: "Opzioni", style: "bg-accent-ai/15 text-accent-ai" };
  return { label: "Altro", style: "bg-faint/15 text-faint" };
}

export default function OwnershipPanel({ symbol }: Props) {
  const [data, setData] = useState<OwnershipSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAllTx, setShowAllTx] = useState(false);

  useEffect(() => {
    setData(null);
    setError(null);
    setShowAllTx(false);
    fetchOwnership(symbol)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [symbol]);

  if (error) return <p className="text-sm text-negative">{error}</p>;
  if (!data)
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );

  if (!data.available) {
    return (
      <p className="text-sm text-faint">
        Dati su grandi investitori non disponibili per {symbol}.
      </p>
    );
  }

  const holders = data.topHolders ?? [];
  const transactions = data.recentInsiderTransactions ?? [];
  const institutional = data.institutionsPercentHeld ?? 0;
  const insider = data.insidersPercentHeld ?? 0;
  const other = Math.max(0, 100 - institutional - insider);
  const visibleTx = showAllTx ? transactions : transactions.slice(0, 5);

  return (
    <div className="flex flex-col gap-5">
      {/* Struttura proprietaria: riepilogo visivo in cima, prima di ogni dettaglio */}
      <div>
        <p className="text-sm font-semibold mb-2">Chi possiede {symbol}</p>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-hover">
          <div className="bg-accent" style={{ width: `${institutional}%` }} />
          <div className="bg-accent-ai" style={{ width: `${insider}%` }} />
          <div className="bg-faint/40" style={{ width: `${other}%` }} />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Istituzionale <span className="font-mono text-faint">{formatShare(institutional)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent-ai" />
            Insider (dirigenti/board) <span className="font-mono text-faint">{formatShare(insider)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-faint/40" />
            Altro (retail, ecc.) <span className="font-mono text-faint">{formatShare(other)}</span>
          </span>
        </div>
      </div>

      {holders.length > 0 && (
        <div>
          <p className="text-sm font-semibold mb-2 flex items-center gap-1">
            Maggiori investitori istituzionali
            <InfoTooltip text="Dati dagli ultimi depositi 13F presso la SEC - non sono in tempo reale: arrivano con circa 45 giorni di ritardo dalla fine del trimestre." />
          </p>

          <div className={`grid ${HOLDERS_GRID} gap-2 px-2 pb-1.5 border-b border-border text-[11px] uppercase tracking-wide text-faint`}>
            <span>Holder</span>
            <span className="text-right hidden sm:block">Azioni</span>
            <span className="text-right">Quota</span>
            <span className="text-right">Var. trim.</span>
          </div>
          <div className="flex flex-col">
            {holders.map((h) => (
              <div
                key={h.holder}
                className={`grid ${HOLDERS_GRID} items-center gap-2 px-2 py-2 text-sm border-b border-border/50 last:border-0 hover:bg-surface-hover transition-colors`}
              >
                <span className="truncate">{h.holder}</span>
                <span className="font-mono text-xs text-right text-faint hidden sm:block">
                  {formatCompact(h.shares)}
                </span>
                <span className="font-mono text-xs text-right">{formatShare(h.pctHeld)}</span>
                <span
                  className={`font-mono text-xs text-right ${
                    (h.pctChange ?? 0) >= 0 ? "text-positive" : "text-negative"
                  }`}
                >
                  {h.pctChange !== null ? formatPercent(h.pctChange) : "n/d"}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-faint mt-1.5">
            Dati riferiti al {holders[0]?.dateReported ?? "n/d"} (ultimo 13F disponibile)
          </p>
        </div>
      )}

      {transactions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold">Transazioni recenti di insider</p>
            <span className="text-xs text-faint font-mono">{transactions.length} totali</span>
          </div>
          <ul className="flex flex-col">
            {visibleTx.map((tx, i) => {
              const { label, style } = classifyTransaction(tx.text);
              return (
                <li
                  key={i}
                  className="flex items-start gap-2.5 px-2 py-2 border-b border-border/50 last:border-0 hover:bg-surface-hover transition-colors text-sm"
                >
                  <span className={`mt-0.5 flex-shrink-0 w-20 text-center rounded px-1.5 py-0.5 text-[10px] font-medium ${style}`}>
                    {label}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block">{tx.insider}</span>
                    <span className="text-xs text-faint">{tx.position}</span>
                  </span>
                  <span className="flex-shrink-0 text-xs text-faint whitespace-nowrap font-mono text-right">
                    {formatCompact(tx.value)}
                    <br />
                    {tx.date}
                  </span>
                </li>
              );
            })}
          </ul>
          {transactions.length > 5 && (
            <button
              onClick={() => setShowAllTx((s) => !s)}
              className="text-xs text-accent hover:underline mt-2"
            >
              {showAllTx ? "Mostra meno" : `Mostra tutte (${transactions.length})`}
            </button>
          )}
        </div>
      )}

      <p className="text-xs text-faint italic">
        Dati storici (SEC/13F), non consulenza finanziaria. L&apos;attività di grandi investitori
        o insider non predice i movimenti futuri del titolo.
      </p>
    </div>
  );
}
