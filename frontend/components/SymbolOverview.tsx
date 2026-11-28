"use client";

import { useEffect, useState } from "react";
import { fetchOverview } from "@/lib/api";
import { formatCompact, formatPercent, formatPrice } from "@/lib/format";
import { SymbolOverview as SymbolOverviewType } from "@/lib/types";
import Skeleton from "./ui/Skeleton";

type Props = {
  symbol: string;
};

export default function SymbolOverview({ symbol }: Props) {
  const [data, setData] = useState<SymbolOverviewType | null>(null);

  useEffect(() => {
    setData(null);
    fetchOverview(symbol)
      .then(setData)
      .catch(() => setData({ symbol, available: false }));
  }, [symbol]);

  if (!data) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (!data.available) {
    return <p className="text-sm text-faint">Dati di overview non disponibili per {symbol}.</p>;
  }

  const stats = [
    {
      label: "Range giornaliero",
      value: `${formatPrice(data.dayLow, data.currency)} – ${formatPrice(data.dayHigh)}`,
    },
    {
      label: "Range 52 settimane",
      value: `${formatPrice(data.yearLow)} – ${formatPrice(data.yearHigh)}`,
    },
    { label: "Capitalizzazione", value: formatCompact(data.marketCap) },
    { label: "Volume medio (3m)", value: formatCompact(data.averageVolume) },
    { label: "Variazione 1 anno", value: formatPercent(data.yearChangePct) },
    { label: "Media mobile 50gg", value: formatPrice(data.fiftyDayAverage) },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-sm">
      {stats.map((s) => (
        <div key={s.label} className="rounded-lg bg-surface-hover px-3 py-2">
          <p className="text-[11px] text-faint font-sans mb-0.5">{s.label}</p>
          <p className="text-foreground">{s.value}</p>
        </div>
      ))}
    </div>
  );
}
