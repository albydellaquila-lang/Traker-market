"use client";

import { useEffect, useState } from "react";
import BasketSelector from "@/components/BasketSelector";
import ChatPanel from "@/components/ChatPanel";
import ForecastPanel from "@/components/ForecastPanel";
import MacroPanel from "@/components/MacroPanel";
import PriceChart from "@/components/PriceChart";
import QuotesList from "@/components/QuotesList";
import SentimentPanel from "@/components/SentimentPanel";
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
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-4">
        <h1 className="text-xl font-semibold">AI Market & Macro Intelligence Tracker</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Dashboard educativa di mercato con dati live — non è consulenza finanziaria.
        </p>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1 flex flex-col gap-6">
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <h2 className="font-semibold mb-3">Paniere</h2>
            <BasketSelector
              basket={basket}
              onAdd={addTicker}
              onRemove={removeTicker}
              onApplyPreset={applyPreset}
            />
          </div>

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <h2 className="font-semibold mb-3">Prezzi live</h2>
            {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
            <QuotesList quotes={quotes} selected={selected} onSelect={setSelected} />
          </div>

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <h2 className="font-semibold mb-3">Assistente (AI)</h2>
            <ChatPanel symbol={selected} basket={basket} />
          </div>
        </section>

        <section className="lg:col-span-2 flex flex-col gap-6">
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            {selected ? (
              <PriceChart symbol={selected} />
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Seleziona un titolo dal paniere per vedere lo storico prezzi.
              </p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <h2 className="font-semibold mb-3">Sentiment news</h2>
            {selected ? (
              <SentimentPanel symbol={selected} />
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Seleziona un titolo dal paniere per vedere il sentiment delle news.
              </p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <h2 className="font-semibold mb-3">Previsione (educativa)</h2>
            {selected ? (
              <ForecastPanel symbol={selected} />
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Seleziona un titolo dal paniere per vedere la previsione.
              </p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <h2 className="font-semibold mb-3">Contesto macroeconomico (US)</h2>
            <MacroPanel />
          </div>
        </section>
      </main>
    </div>
  );
}
