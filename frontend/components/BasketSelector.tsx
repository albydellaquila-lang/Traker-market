"use client";

import { useState } from "react";
import { SECTOR_PRESETS } from "@/lib/presets";

type Props = {
  basket: string[];
  onAdd: (ticker: string) => void;
  onRemove: (ticker: string) => void;
  onApplyPreset: (tickers: string[]) => void;
};

export default function BasketSelector({ basket, onAdd, onRemove, onApplyPreset }: Props) {
  const [input, setInput] = useState("");

  function handleAdd() {
    const symbol = input.trim().toUpperCase();
    if (symbol) {
      onAdd(symbol);
      setInput("");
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

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-faint mb-2">
          Aggiungi un titolo (es. TSLA)
        </p>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Ticker"
            className="w-32 rounded-md border border-border bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
          <button
            onClick={handleAdd}
            className="rounded-md bg-accent text-white px-3 py-1.5 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Aggiungi
          </button>
        </div>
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
