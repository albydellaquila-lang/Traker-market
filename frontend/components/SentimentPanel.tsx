"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchSentiment } from "@/lib/api";
import { CHART_COLORS } from "@/lib/chartColors";
import { formatRelativeTime } from "@/lib/format";
import { SentimentSnapshot } from "@/lib/types";
import Skeleton from "./ui/Skeleton";

type Props = {
  symbol: string;
};

const LABEL_TEXT: Record<string, string> = {
  positive: "Positivo",
  negative: "Negativo",
  neutral: "Neutro",
};

const LABEL_STYLES: Record<string, string> = {
  positive: "bg-positive/15 text-positive",
  negative: "bg-negative/15 text-negative",
  neutral: "bg-faint/15 text-faint",
};

const VERDICT_TEXT: Record<string, string> = {
  positivo: "Sentiment prevalentemente positivo",
  negativo: "Sentiment prevalentemente negativo",
  misto: "Sentiment misto, nessun segnale netto",
};

export default function SentimentPanel({ symbol }: Props) {
  const [snapshot, setSnapshot] = useState<SentimentSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSnapshot(null);
    setError(null);
    fetchSentiment(symbol).then(setSnapshot).catch((err) => setError(err.message));
  }, [symbol]);

  if (error) return <p className="text-sm text-negative">{error}</p>;
  if (!snapshot)
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-[100px] w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );

  if (!snapshot.configured) {
    return <p className="text-sm text-faint">{snapshot.message}</p>;
  }

  if (snapshot.articles.length === 0) {
    return <p className="text-sm text-faint">Nessuna news recente trovata per {symbol}.</p>;
  }

  const summary = snapshot.summary;

  return (
    <div className="flex flex-col gap-4">
      {summary && (
        <div className="rounded-lg bg-surface-hover p-3">
          <p className="font-medium text-sm mb-1">{VERDICT_TEXT[summary.verdict]}</p>
          <p className="text-xs text-faint">
            {summary.positive} positive · {summary.negative} negative · {summary.neutral} neutre
            — su {summary.total} articoli analizzati (ultimi 7 giorni)
          </p>
        </div>
      )}

      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={snapshot.timeline}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: CHART_COLORS.faint }} axisLine={{ stroke: CHART_COLORS.border }} tickLine={false} />
          <YAxis domain={[-1, 1]} tick={{ fontSize: 11, fill: CHART_COLORS.faint }} width={35} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: CHART_COLORS.surface,
              border: `1px solid ${CHART_COLORS.border}`,
              borderRadius: 6,
              fontSize: 12,
            }}
          />
          <Bar dataKey="averageSentiment" radius={[3, 3, 3, 3]} isAnimationActive={false}>
            {snapshot.timeline.map((day, i) => (
              <Cell key={i} fill={day.averageSentiment >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <ul className="flex flex-col gap-1.5">
        {snapshot.articles.map((article, i) => (
          <li key={i}>
            <a
              href={article.url ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-surface-hover transition-colors"
            >
              <span
                className={`mt-0.5 flex-shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${LABEL_STYLES[article.sentimentLabel]}`}
              >
                {LABEL_TEXT[article.sentimentLabel]}
              </span>
              <span className="text-sm flex-1">{article.headline}</span>
              <span className="flex-shrink-0 text-xs text-faint whitespace-nowrap">
                {article.source} · {formatRelativeTime(article.datetime)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
