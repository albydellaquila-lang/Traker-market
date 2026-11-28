"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MacroSeriesCard from "@/components/MacroSeriesCard";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { fetchMacroDetail } from "@/lib/api";
import { MacroDetail } from "@/lib/types";

export default function MacroPage() {
  const [data, setData] = useState<MacroDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMacroDetail()
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setError(null);
        setActiveRegion((prev) => prev ?? d.regions[0]?.region ?? null);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const region = data?.regions.find((r) => r.region === activeRegion) ?? data?.regions[0];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <Link href="/" className="text-sm text-accent hover:underline flex items-center gap-1">
            ← Dashboard
          </Link>
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span className="text-sm font-semibold">Contesto macroeconomico globale</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 flex flex-col gap-6">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h1 className="text-2xl font-bold tracking-tight mb-2">
            L&apos;economia globale, in dettaglio
          </h1>
          <p className="text-muted text-sm max-w-2xl">
            Stati Uniti, Eurozona, Regno Unito e Giappone — inflazione, lavoro, crescita, tassi
            e cambi, con dati reali da FRED (Federal Reserve Economic Data, che mirra anche fonti
            BCE/OCSE/Bank of Japan). Alcune serie internazionali disponibili gratuitamente erano
            aggiornate a 1-3 anni fa: le abbiamo escluse piuttosto che mostrarle come se fossero
            correnti.
          </p>
        </div>

        {error && <p className="text-sm text-negative">{error}</p>}

        {!data && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        )}

        {data && !data.configured && <p className="text-sm text-faint">{data.message}</p>}

        {data?.configured && data.regions.length > 0 && (
          <>
            <div className="flex flex-wrap gap-2 sticky top-[73px] z-10 bg-background py-2 -my-2">
              {data.regions.map((r) => (
                <button
                  key={r.region}
                  onClick={() => setActiveRegion(r.region)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    region?.region === r.region
                      ? "bg-accent text-white"
                      : "bg-surface-hover text-muted hover:text-foreground"
                  }`}
                >
                  {r.region}
                </button>
              ))}
            </div>

            {region?.categories.map((group) => (
              <Card key={group.category} title={group.category}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {group.series.map((s) => (
                    <MacroSeriesCard key={s.seriesId} series={s} />
                  ))}
                </div>
              </Card>
            ))}
          </>
        )}

        <p className="text-xs text-faint italic">
          Dati storici, a scopo educativo. Non è consulenza finanziaria o economica.
        </p>
      </main>
    </div>
  );
}
