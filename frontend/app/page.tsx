"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BasketSelector from "@/components/BasketSelector";
import ChatPanel from "@/components/ChatPanel";
import ForecastPreview from "@/components/ForecastPreview";
import Hero from "@/components/Hero";
import MacroPanel from "@/components/MacroPanel";
import OwnershipPreview from "@/components/OwnershipPreview";
import PriceChart from "@/components/PriceChart";
import QuotesList from "@/components/QuotesList";
import SentimentPreview from "@/components/SentimentPreview";
import Card from "@/components/ui/Card";
import { fetchQuotes } from "@/lib/api";
import { BASKET_STORAGE_KEY, DEFAULT_PRESET_ID, SECTOR_PRESETS } from "@/lib/presets";
import { Quote } from "@/lib/types";

const REFRESH_INTERVAL_MS = 60_000;

function loadStoredBasket(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BASKET_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // localStorage non disponibile o dato corrotto: si riparte dal preset di default
  }
  return SECTOR_PRESETS.find((p) => p.id === DEFAULT_PRESET_ID)?.tickers ?? [];
}

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-faint">{message}</p>;
}

function ViewAllLink({ href }: { href: string }) {
  return (
    <Link href={href} className="text-xs text-accent hover:underline flex-shrink-0">
      Vedi tutto →
    </Link>
  );
}

export default function Home() {
  const [basket, setBasket] = useState<string[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const initial = loadStoredBasket();
    setBasket(initial);
    setSelected(initial[0] ?? null);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basket));
  }, [basket, hydrated]);

  useEffect(() => {
    if (!hydrated || basket.length === 0) {
      setQuotes([]);
      return;
    }
    let cancelled = false;

    function load() {
      fetchQuotes(basket)
        .then((data) => {
          if (!cancelled) {
            setQuotes(data);
            setError(null);
          }
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        });
    }

    load();
    const interval = setInterval(load, REFRESH_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [basket, hydrated]);

  function addTicker(ticker: string) {
    setBasket((prev) => (prev.includes(ticker) ? prev : [...prev, ticker]));
    setSelected(ticker);
  }

  function removeTicker(ticker: string) {
    setBasket((prev) => prev.filter((t) => t !== ticker));
    setSelected((prev) => (prev === ticker ? null : prev));
  }

  function applyPreset(tickers: string[]) {
    setBasket(tickers);
    setSelected(tickers[0] ?? null);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent-ai" />
          <span className="text-sm font-semibold">AI Market & Macro Intelligence Tracker</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 flex flex-col gap-6">
        <Hero />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1 flex flex-col gap-6">
          <Card title="Paniere">
            <BasketSelector
              basket={basket}
              onAdd={addTicker}
              onRemove={removeTicker}
              onApplyPreset={applyPreset}
            />
          </Card>

          {hydrated && basket.length === 0 ? (
            <Card title="Benvenuto 👋">
              <p className="text-sm text-muted">
                Parti da un settore predefinito qui sopra, o aggiungi un titolo a tuo piacimento
                (es. <span className="font-mono">TSLA</span>). Da lì potrai vedere prezzi live,
                sentiment delle news, una previsione con backtest e chiedere tutto a un
                assistente AI.
              </p>
            </Card>
          ) : (
            <>
              <Card title="Prezzi live">
                {error && <p className="text-sm text-negative mb-2">{error}</p>}
                <QuotesList quotes={quotes} selected={selected} onSelect={setSelected} />
              </Card>

              <Card title="Assistente" accent="ai">
                <ChatPanel symbol={selected} basket={basket} />
              </Card>
            </>
          )}
        </section>

        <section className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            {selected ? (
              <PriceChart symbol={selected} />
            ) : (
              <EmptyState message="Seleziona un titolo dal paniere per vedere lo storico prezzi." />
            )}
          </Card>

          <Card
            title="Grandi investitori"
            action={selected && <ViewAllLink href={`/stock/${selected}`} />}
          >
            {selected ? (
              <OwnershipPreview symbol={selected} />
            ) : (
              <EmptyState message="Seleziona un titolo dal paniere per vedere chi lo possiede." />
            )}
          </Card>

          <Card
            title="Sentiment news"
            accent="ai"
            action={selected && <ViewAllLink href={`/stock/${selected}`} />}
          >
            {selected ? (
              <SentimentPreview symbol={selected} />
            ) : (
              <EmptyState message="Seleziona un titolo dal paniere per vedere il sentiment delle news." />
            )}
          </Card>

          <Card
            title="Previsione"
            accent="ai"
            action={selected && <ViewAllLink href={`/stock/${selected}`} />}
          >
            {selected ? (
              <ForecastPreview symbol={selected} />
            ) : (
              <EmptyState message="Seleziona un titolo dal paniere per vedere la previsione." />
            )}
          </Card>

          <Card title="Contesto macroeconomico (US)" action={<ViewAllLink href="/macro" />}>
            <MacroPanel />
          </Card>
        </section>
        </div>
      </main>
    </div>
  );
}
