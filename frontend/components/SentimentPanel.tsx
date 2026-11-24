"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchSentiment } from "@/lib/api";
import { SentimentSnapshot } from "@/lib/types";

type Props = {
  symbol: string;
};

const LABEL_COLORS: Record<string, string> = {
  positive: "#10b981",
  negative: "#ef4444",
  neutral: "#a1a1aa",
};

export default function SentimentPanel({ symbol }: Props) {
  const [snapshot, setSnapshot] = useState<SentimentSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSnapshot(null);
    setError(null);
    fetchSentiment(symbol).then(setSnapshot).catch((err) => setError(err.message));
  }, [symbol]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!snapshot) return <p className="text-sm text-zinc-500">Caricamento...</p>;

  if (!snapshot.configured) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">{snapshot.message}</p>;
  }

  if (snapshot.articles.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Nessuna news recente trovata per {symbol}.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={snapshot.timeline}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis domain={[-1, 1]} tick={{ fontSize: 11 }} width={35} />
          <Tooltip />
          <Bar dataKey="averageSentiment">
            {snapshot.timeline.map((day, i) => (
              <Cell key={i} fill={day.averageSentiment >= 0 ? "#10b981" : "#ef4444"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <ul className="flex flex-col gap-2">
        {snapshot.articles.map((article, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span
              className="mt-1 h-2 w-2 flex-shrink-0 rounded-full"
              style={{ backgroundColor: LABEL_COLORS[article.sentimentLabel] }}
            />
            <a
              href={article.url ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {article.headline}
            </a>
            <span className="ml-auto flex-shrink-0 text-xs text-zinc-400">{article.source}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
