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
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2">
          Settori predefiniti
        </p>
        <div className="flex flex-wrap gap-2">
          {SECTOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onApplyPreset(preset.tickers)}
              className="rounded-full border border-zinc-300 dark:border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2">
          Aggiungi un titolo (es. TSLA)
        </p>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Ticker"
            className="w-32 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-sm"
          />
          <button
            onClick={handleAdd}
            className="rounded-md bg-foreground text-background px-3 py-1.5 text-sm font-medium hover:opacity-90"
          >
            Aggiungi
          </button>
        </div>
      </div>

      {basket.length > 0 && (
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2">
            Paniere attuale
          </p>
          <div className="flex flex-wrap gap-2">
            {basket.map((symbol) => (
              <span
                key={symbol}
                className="flex items-center gap-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-sm"
              >
                {symbol}
                <button
                  onClick={() => onRemove(symbol)}
                  aria-label={`Rimuovi ${symbol}`}
                  className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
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
