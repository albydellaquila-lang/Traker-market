"use client";

import { Line, LineChart, ResponsiveContainer } from "recharts";
import { CHART_COLORS } from "@/lib/chartColors";
import { MacroSeriesDetail } from "@/lib/types";
import InfoTooltip from "./ui/InfoTooltip";

const NOTES: Record<string, string> = {
  T10Y2Y:
    "Quando questo spread scende sotto zero (curva dei rendimenti invertita), storicamente ha anticipato quasi ogni recessione USA degli ultimi 50 anni - con un anticipo di mesi o anni.",
  UMCSENT:
    "Indice di fiducia dei consumatori (Università del Michigan): valori bassi segnalano pessimismo su spesa ed economia futura.",
  PCEPILFE:
    "È la misura di inflazione che la Federal Reserve guarda più da vicino per le decisioni sui tassi, più del CPI classico.",
};

type Props = {
  series: MacroSeriesDetail;
};

export default function MacroSeriesCard({ series }: Props) {
  const delta =
    series.value !== null && series.previousValue !== null
      ? series.value - series.previousValue
      : null;
  const note = NOTES[series.seriesId];

  return (
    <div className="rounded-lg bg-surface-hover p-3">
      <p className="text-xs text-faint mb-0.5 flex items-center gap-1">
        {series.label}
        {note && <InfoTooltip text={note} />}
      </p>
      <p className="text-lg font-semibold font-mono">
        {series.value !== null ? series.value.toLocaleString("it-IT") : "—"}
      </p>
      <p className="text-xs text-faint font-mono mb-2">
        {series.date}
        {delta !== null && (
          <span className={delta >= 0 ? "text-positive" : "text-negative"}>
            {" "}
            ({delta >= 0 ? "+" : ""}
            {delta.toFixed(2)})
          </span>
        )}
      </p>
      {series.history.length > 1 && (
        <ResponsiveContainer width="100%" height={40}>
          <LineChart data={series.history}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={CHART_COLORS.accent}
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
