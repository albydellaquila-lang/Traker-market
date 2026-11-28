"use client";

import { Quote } from "@/lib/types";

type Props = {
  quotes: Quote[];
  selected: string | null;
  onSelect: (symbol: string) => void;
};

function formatPrice(value: number | null, currency: string | null) {
  if (value === null) return "—";
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: currency ?? "USD",
  }).format(value);
}

export default function QuotesList({ quotes, selected, onSelect }: Props) {
  if (quotes.length === 0) {
    return (
      <p className="text-sm text-faint">Aggiungi almeno un titolo al paniere per vedere i prezzi live.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {quotes.map((quote) => {
        const isPositive = (quote.change ?? 0) >= 0;
        return (
          <li key={quote.symbol}>
            <button
              onClick={() => onSelect(quote.symbol)}
              className={`w-full flex items-center justify-between py-2.5 px-3 rounded-lg text-left transition-colors ${
                selected === quote.symbol
                  ? "bg-surface-hover ring-1 ring-accent/40"
                  : "hover:bg-surface-hover"
              }`}
            >
              <span className="font-medium font-mono text-sm">{quote.symbol}</span>
              <span className="flex items-center gap-3 font-mono text-sm">
                <span>{formatPrice(quote.price, quote.currency)}</span>
                <span
                  className={`w-20 text-right ${isPositive ? "text-positive" : "text-negative"}`}
                >
                  {quote.changePercent !== null
                    ? `${isPositive ? "+" : ""}${quote.changePercent.toFixed(2)}%`
                    : "—"}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
