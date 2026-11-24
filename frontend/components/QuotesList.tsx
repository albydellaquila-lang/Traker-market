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
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Aggiungi almeno un titolo al paniere per vedere i prezzi live.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {quotes.map((quote) => {
        const isPositive = (quote.change ?? 0) >= 0;
        return (
          <li key={quote.symbol}>
            <button
              onClick={() => onSelect(quote.symbol)}
              className={`w-full flex items-center justify-between py-2.5 px-2 rounded-md text-left transition-colors ${
                selected === quote.symbol
                  ? "bg-zinc-100 dark:bg-zinc-800"
                  : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
              }`}
            >
              <span className="font-medium">{quote.symbol}</span>
              <span className="flex items-center gap-3">
                <span>{formatPrice(quote.price, quote.currency)}</span>
                <span
                  className={`text-sm w-20 text-right ${
                    isPositive ? "text-emerald-600" : "text-red-600"
                  }`}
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
