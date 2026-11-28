"use client";

import { useEffect, useRef, useState } from "react";
import { searchSymbols } from "@/lib/api";
import { SECTOR_PRESETS } from "@/lib/presets";
import { SymbolSearchResult } from "@/lib/types";

type Props = {
  basket: string[];
  onAdd: (ticker: string) => void;
  onRemove: (ticker: string) => void;
  onApplyPreset: (tickers: string[]) => void;
};

export default function BasketSelector({ basket, onAdd, onRemove, onApplyPreset }: Props) {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<SymbolSearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = input.trim();
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      searchSymbols(query)
        .then(setSuggestions)
        .catch(() => setSuggestions([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleAdd(symbol?: string) {
    const value = (symbol ?? input).trim().toUpperCase();
    if (value) {
      onAdd(value);
      setInput("");
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-faint mb-2">
          Settori predefiniti
        </p>
        <div className="flex flex-wrap gap-2">
          {SECTOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onApplyPreset(preset.tickers)}
              className="rounded-full border border-border px-3 py-1 text-sm hover:bg-surface-hover hover:border-accent transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={containerRef} className="relative">
        <p className="text-xs font-medium uppercase tracking-wide text-faint mb-2">
          Aggiungi un titolo (nome o ticker, es. Oracle o TSLA)
        </p>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Es: Oracle, TSLA..."
            className="flex-1 rounded-md border border-border bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
          <button
            onClick={() => handleAdd()}
            className="rounded-md bg-accent text-white px-3 py-1.5 text-sm font-medium hover:opacity-90 transition-opacity flex-shrink-0"
          >
            Aggiungi
          </button>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-20 mt-1 w-full rounded-md border border-border bg-surface shadow-lg overflow-hidden">
            {suggestions.map((s) => (
              <button
                key={s.symbol}
                onClick={() => handleAdd(s.symbol)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left hover:bg-surface-hover transition-colors"
              >
                <span className="truncate">
                  <span className="font-mono font-medium">{s.symbol}</span>
                  {s.name && <span className="text-faint"> · {s.name}</span>}
                </span>
                {s.exchange && (
                  <span className="text-xs text-faint flex-shrink-0">{s.exchange}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {basket.length > 0 && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-faint mb-2">
            Paniere attuale
          </p>
          <div className="flex flex-wrap gap-2">
            {basket.map((symbol) => (
              <span
                key={symbol}
                className="flex items-center gap-1.5 rounded-full bg-surface-hover px-3 py-1 text-sm font-mono"
              >
                {symbol}
                <button
                  onClick={() => onRemove(symbol)}
                  aria-label={`Rimuovi ${symbol}`}
                  className="text-faint hover:text-negative transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
