"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchHistory } from "@/lib/api";
import { CHART_COLORS } from "@/lib/chartColors";
import { HistoryPoint } from "@/lib/types";
import SymbolOverview from "./SymbolOverview";
import Skeleton from "./ui/Skeleton";

const RANGES = [
  { id: "1mo", label: "1M" },
  { id: "3mo", label: "3M" },
  { id: "6mo", label: "6M" },
  { id: "1y", label: "1A" },
  { id: "5y", label: "5A" },
];

type Props = {
  symbol: string;
};

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-lg">
      <p className="text-faint mb-0.5">{label}</p>
      <p className="font-mono font-medium">{payload[0].value}</p>
    </div>
  );
}

export default function PriceChart({ symbol }: Props) {
  const [range, setRange] = useState("1mo");
  const [points, setPoints] = useState<HistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchHistory(symbol, range)
      .then((data) => {
        if (!cancelled) setPoints(data.points);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [symbol, range]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold font-mono text-lg">{symbol}</h3>
        <div className="flex gap-1 rounded-lg bg-surface-hover p-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                range === r.id ? "bg-accent text-white" : "hover:bg-surface text-muted"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <Skeleton className="h-[280px] w-full" />}
      {error && <p className="text-sm text-negative">{error}</p>}
      {!loading && !error && (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={points}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.accent} stopOpacity={0.25} />
                <stop offset="100%" stopColor={CHART_COLORS.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: CHART_COLORS.faint }}
              minTickGap={30}
              axisLine={{ stroke: CHART_COLORS.border }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: CHART_COLORS.faint }}
              domain={["auto", "auto"]}
              width={55}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="close"
              stroke={CHART_COLORS.accent}
              strokeWidth={2}
              fill="url(#priceFill)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      <SymbolOverview symbol={symbol} />
    </div>
  );
}
