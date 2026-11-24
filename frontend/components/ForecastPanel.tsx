"use client";

import { useEffect, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchForecast, fetchHistory } from "@/lib/api";
import { ForecastSnapshot } from "@/lib/types";

type Props = {
  symbol: string;
};

type ChartPoint = {
  date: string;
  actual?: number;
  predicted?: number;
  range?: [number, number];
};

export default function ForecastPanel({ symbol }: Props) {
  const [snapshot, setSnapshot] = useState<ForecastSnapshot | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSnapshot(null);
    setChartData([]);
    setError(null);

    Promise.all([fetchForecast(symbol), fetchHistory(symbol, "1mo")])
      .then(([forecast, history]) => {
        setSnapshot(forecast);

        const historyPoints: ChartPoint[] = history.points.map((p) => ({
          date: p.date,
          actual: p.close,
        }));

        const forecastPoints: ChartPoint[] = (forecast.forecast ?? []).map((p) => ({
          date: p.date,
          predicted: p.predicted,
          range: [p.lower, p.upper],
        }));

        // Bridge the gap: anchor the forecast line to the last known actual close.
        if (historyPoints.length > 0 && forecastPoints.length > 0) {
          const last = historyPoints[historyPoints.length - 1];
          forecastPoints.unshift({ date: last.date, predicted: last.actual });
        }

        setChartData([...historyPoints, ...forecastPoints]);
      })
      .catch((err) => setError(err.message));
  }, [symbol]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!snapshot) return <p className="text-sm text-zinc-500">Caricamento...</p>;

  if (snapshot.error) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">{snapshot.error}</p>;
  }

  const backtest = snapshot.backtest;
  const modelBeatsNaive = backtest && backtest.model.mape < backtest.naiveBaseline.mape;

  return (
    <div className="flex flex-col gap-4">
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={20} />
          <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} width={55} />
          <Tooltip />
          <Area
            dataKey="range"
            stroke="none"
            fill="#3b82f6"
            fillOpacity={0.12}
            connectNulls
          />
          <Line
            dataKey="actual"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />
          <Line
            dataKey="predicted"
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-md border border-zinc-200 dark:border-zinc-800 p-3">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Volatilità annualizzata</p>
          <p className="text-lg font-semibold">{snapshot.volatility?.annualizedPct}%</p>
        </div>
        <div className="rounded-md border border-zinc-200 dark:border-zinc-800 p-3">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Modello: {snapshot.model}
          </p>
          <p className="text-xs text-zinc-400">Aggiornato al {snapshot.asOfDate}</p>
        </div>
      </div>

      {backtest && (
        <div className="rounded-md border border-zinc-200 dark:border-zinc-800 p-3 text-sm">
          <p className="font-medium mb-1">
            Accuratezza storica (backtest su {backtest.windowDays} giorni)
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">
            Errore medio (MAPE): modello {backtest.model.mape}% vs baseline &ldquo;nessuna
            variazione&rdquo; {backtest.naiveBaseline.mape}%
            {modelBeatsNaive ? " — il modello batte la baseline." : " — il modello NON batte la baseline."}
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">
            Accuratezza direzionale: {backtest.model.directionalAccuracyPct}% (50% = lancio di
            una moneta)
          </p>
        </div>
      )}

      <p className="text-xs text-zinc-400 italic">{snapshot.disclaimer}</p>
    </div>
  );
}
