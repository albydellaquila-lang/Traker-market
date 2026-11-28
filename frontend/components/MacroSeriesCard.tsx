"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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
  VIXCLS:
    "Il \"fear index\": misura quanta volatilità si aspetta il mercato azionario USA nei prossimi 30 giorni. Sopra 30 indica nervosismo diffuso, sotto 15 mercati calmi.",
  ICSA:
    "Nuove richieste di sussidio di disoccupazione nell'ultima settimana - il segnale più tempestivo sul mercato del lavoro, aggiornato ogni settimana invece che ogni mese.",
  ECBDFR: "Il tasso a cui la BCE remunera i depositi delle banche - l'equivalente europeo del Fed Funds.",
  IRSTCI01GBM156N: "Tasso overnight di riferimento del Regno Unito - l'equivalente britannico del Fed Funds.",
  IRSTCI01JPM156N: "Tasso overnight di riferimento giapponese - rimasto quasi a zero per decenni, ora in lenta risalita.",
};

type Props = {
  series: MacroSeriesDetail;
};

function SeriesTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-2 py-1 text-xs shadow-lg">
      <p className="text-faint">{label}</p>
      <p className="font-mono font-medium">{payload[0].value.toLocaleString("it-IT")}</p>
    </div>
  );
}

export default function MacroSeriesCard({ series }: Props) {
  const delta =
    series.value !== null && series.previousValue !== null
      ? series.value - series.previousValue
      : null;
  const note = NOTES[series.seriesId];
  const gradientId = `macro-fill-${series.seriesId}`;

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
        <ResponsiveContainer width="100%" height={110}>
          <AreaChart data={series.history}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.accent} stopOpacity={0.3} />
                <stop offset="100%" stopColor={CHART_COLORS.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} vertical={false} />
            <XAxis dataKey="date" hide />
            <YAxis domain={["auto", "auto"]} hide />
            <Tooltip content={<SeriesTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={CHART_COLORS.accent}
              strokeWidth={1.75}
              fill={`url(#${gradientId})`}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
