"use client";

import { useEffect, useState } from "react";
import { fetchMacroSnapshot } from "@/lib/api";
import { MacroSnapshot } from "@/lib/types";
import Skeleton from "./ui/Skeleton";

export default function MacroPanel() {
  const [snapshot, setSnapshot] = useState<MacroSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMacroSnapshot().then(setSnapshot).catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p className="text-sm text-negative">{error}</p>;
  }

  if (!snapshot) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!snapshot.configured) {
    return <p className="text-sm text-faint">{snapshot.message}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {snapshot.indicators.map((indicator) => {
        const delta =
          indicator.value !== null && indicator.previousValue !== null
            ? indicator.value - indicator.previousValue
            : null;
        return (
          <div key={indicator.seriesId} className="rounded-lg bg-surface-hover p-3">
            <p className="text-xs text-faint mb-0.5">{indicator.label}</p>
            <p className="text-lg font-semibold font-mono">
              {indicator.value !== null ? indicator.value.toLocaleString("it-IT") : "—"}
            </p>
            <p className="text-xs text-faint font-mono">
              {indicator.date}
              {delta !== null && (
                <span className={delta >= 0 ? "text-positive" : "text-negative"}>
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
