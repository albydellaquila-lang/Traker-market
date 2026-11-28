"use client";

import { useEffect, useState } from "react";
import { fetchForecast } from "@/lib/api";
import { ForecastSnapshot } from "@/lib/types";
import Skeleton from "./ui/Skeleton";

type Props = {
  symbol: string;
};

export default function ForecastPreview({ symbol }: Props) {
  const [data, setData] = useState<ForecastSnapshot | null>(null);

  useEffect(() => {
    setData(null);
    fetchForecast(symbol)
      .then(setData)
      .catch(() => setData({ configured: true, error: "Errore", disclaimer: "" }));
  }, [symbol]);

  if (!data) return <Skeleton className="h-10 w-full" />;
  if (data.error) return <p className="text-sm text-faint">{data.error}</p>;

  const target = data.forecast?.[data.forecast.length - 1];
  const up = target && data.lastClose !== undefined ? target.predicted >= data.lastClose : null;
  const beats = data.backtest && data.backtest.model.mape < data.backtest.naiveBaseline.mape;

  return (
    <div className="flex flex-col gap-1">
      {target && (
        <p className="text-sm">
          Tra {data.horizonDays} giorni:{" "}
          <span className={`font-mono font-medium ${up ? "text-positive" : "text-negative"}`}>
            {target.predicted} {up ? "↑" : "↓"}
          </span>{" "}
          <span className="text-faint">(range {target.lower}-{target.upper})</span>
        </p>
      )}
      <p className="text-xs text-faint">
        Volatilità annualizzata {data.volatility?.annualizedPct}%
        {data.backtest && (
          <> · modello {beats ? "batte" : "non batte"} la baseline naive</>
        )}
      </p>
    </div>
  );
}
