"use client";

import { useEffect, useState } from "react";
import { fetchSentiment } from "@/lib/api";
import { SentimentSnapshot } from "@/lib/types";
import Skeleton from "./ui/Skeleton";

type Props = {
  symbol: string;
};

const VERDICT_TEXT: Record<string, string> = {
  positivo: "Sentiment prevalentemente positivo",
  negativo: "Sentiment prevalentemente negativo",
  misto: "Sentiment misto, nessun segnale netto",
};

const VERDICT_COLOR: Record<string, string> = {
  positivo: "text-positive",
  negativo: "text-negative",
  misto: "text-faint",
};

export default function SentimentPreview({ symbol }: Props) {
  const [data, setData] = useState<SentimentSnapshot | null>(null);

  useEffect(() => {
    setData(null);
    fetchSentiment(symbol)
      .then(setData)
      .catch(() => setData({ configured: true, message: "Errore", symbol, timeline: [], articles: [] }));
  }, [symbol]);

  if (!data) return <Skeleton className="h-10 w-full" />;
  if (!data.configured) return <p className="text-sm text-faint">{data.message}</p>;
  if (data.articles.length === 0)
    return <p className="text-sm text-faint">Nessuna news recente per {symbol}.</p>;

  const summary = data.summary;

  return (
    <div className="flex flex-col gap-1">
      {summary && (
        <p className={`text-sm font-medium ${VERDICT_COLOR[summary.verdict]}`}>
          {VERDICT_TEXT[summary.verdict]}
        </p>
      )}
      <p className="text-xs text-faint">
        {summary
          ? `${summary.positive} positive · ${summary.negative} negative · ${summary.neutral} neutre su ${summary.total} articoli`
          : `${data.articles.length} articoli analizzati`}
      </p>
    </div>
  );
}
