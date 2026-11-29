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
import { CHART_COLORS } from "@/lib/chartColors";
import { ForecastSnapshot } from "@/lib/types";
import InfoTooltip from "./ui/InfoTooltip";
import Skeleton from "./ui/Skeleton";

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

  if (error) return <p className="text-sm text-negative">{error}</p>;
  if (!snapshot)
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-[220px] w-full" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );

  if (snapshot.error) {
    return <p className="text-sm text-faint">{snapshot.error}</p>;
  }

  const backtest = snapshot.backtest;
  const modelBeatsNaive = backtest && backtest.model.mape < backtest.naiveBaseline.mape;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 rounded-full" style={{ backgroundColor: CHART_COLORS.accent }} />
          Storico
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4 rounded-full"
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, ${CHART_COLORS.accentAi} 0 4px, transparent 4px 7px)`,
            }}
          />
          Previsione (con intervallo di confidenza)
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: CHART_COLORS.faint }}
            minTickGap={20}
            axisLine={{ stroke: CHART_COLORS.border }}
            tickLine={false}
          />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fontSize: 11, fill: CHART_COLORS.faint }}
            width={55}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: CHART_COLORS.surface,
              border: `1px solid ${CHART_COLORS.border}`,
              borderRadius: 6,
              fontSize: 12,
            }}
          />
          <Area
            dataKey="range"
            stroke="none"
            fill={CHART_COLORS.accentAi}
            fillOpacity={0.15}
            connectNulls
            isAnimationActive={false}
          />
          <Line
            dataKey="actual"
            stroke={CHART_COLORS.accent}
            strokeWidth={2}
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="predicted"
            stroke={CHART_COLORS.accentAi}
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-surface-hover p-3">
          <p className="text-xs text-faint mb-0.5 flex items-center gap-1">
            Volatilità annualizzata
            <InfoTooltip text="Deviazione standard dei rendimenti giornalieri degli ultimi 30 giorni, proiettata su base annua. Più alta = prezzo più imprevedibile." />
          </p>
          <p className="text-lg font-semibold font-mono">{snapshot.volatility?.annualizedPct}%</p>
        </div>
        <div className="rounded-lg bg-surface-hover p-3">
          <p className="text-xs text-faint mb-0.5">Modello: {snapshot.model}</p>
          <p className="text-xs text-faint font-mono">Aggiornato al {snapshot.asOfDate}</p>
        </div>
      </div>

      {backtest && (
        <div className="rounded-lg bg-surface-hover p-3 text-sm">
          <p className="font-medium mb-1.5 flex items-center gap-1">
            Accuratezza storica (backtest su {backtest.windowDays} giorni)
            <InfoTooltip text="Il modello viene testato sui giorni passati: per ognuno, si prevede il giorno successivo usando solo dati precedenti, poi si confronta con il valore reale. Così si misura l'affidabilità passata, non quella futura." />
          </p>
          <p className="text-muted">
            Errore medio (MAPE): modello {backtest.model.mape}% vs baseline &ldquo;nessuna
            variazione&rdquo; {backtest.naiveBaseline.mape}%
            {modelBeatsNaive ? " — il modello batte la baseline." : " — il modello NON batte la baseline."}
          </p>
          <p className="text-muted">
            Accuratezza direzionale: {backtest.model.directionalAccuracyPct}% (50% = lancio di
            una moneta)
          </p>
        </div>
      )}

      <p className="text-xs text-faint italic">{snapshot.disclaimer}</p>
    </div>
  );
}
