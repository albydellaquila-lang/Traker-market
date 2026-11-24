"use client";

import { useEffect, useState } from "react";
import { fetchMacroSnapshot } from "@/lib/api";
import { MacroSnapshot } from "@/lib/types";

export default function MacroPanel() {
  const [snapshot, setSnapshot] = useState<MacroSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMacroSnapshot().then(setSnapshot).catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!snapshot) {
    return <p className="text-sm text-zinc-500">Caricamento...</p>;
  }

  if (!snapshot.configured) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{snapshot.message}</p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {snapshot.indicators.map((indicator) => {
        const delta =
          indicator.value !== null && indicator.previousValue !== null
            ? indicator.value - indicator.previousValue
            : null;
        return (
          <div
            key={indicator.seriesId}
            className="rounded-md border border-zinc-200 dark:border-zinc-800 p-3"
          >
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{indicator.label}</p>
            <p className="text-lg font-semibold">
              {indicator.value !== null ? indicator.value.toLocaleString("it-IT") : "—"}
            </p>
            <p className="text-xs text-zinc-400">
              {indicator.date}
              {delta !== null && (
                <span className={delta >= 0 ? "text-emerald-600" : "text-red-600"}>
                  {" "}
                  ({delta >= 0 ? "+" : ""}
                  {delta.toFixed(2)})
                </span>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}
