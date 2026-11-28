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

  useEffect(() => {
    fetchMacroDetail().then(setData).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <Link href="/" className="text-sm text-accent hover:underline flex items-center gap-1">
            ← Dashboard
          </Link>
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span className="text-sm font-semibold">Contesto macroeconomico (US)</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 flex flex-col gap-6">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h1 className="text-2xl font-bold tracking-tight mb-2">
            L&apos;economia USA, in dettaglio
          </h1>
          <p className="text-muted text-sm max-w-2xl">
            Inflazione, lavoro, crescita, tassi e fiducia dei consumatori — dati reali da FRED
            (Federal Reserve Economic Data), con lo storico recente di ogni indicatore. Aggiornati
            alla frequenza con cui li pubblica la fonte ufficiale (mensile o trimestrale, non
            giornaliera).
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

        {data?.configured &&
          data.categories.map((group) => (
            <Card key={group.category} title={group.category}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {group.series.map((s) => (
                  <MacroSeriesCard key={s.seriesId} series={s} />
                ))}
              </div>
            </Card>
          ))}

        <p className="text-xs text-faint italic">
          Dati storici, a scopo educativo. Non è consulenza finanziaria o economica.
        </p>
      </main>
    </div>
  );
}
