"use client";

import { useEffect, useState } from "react";
import { fetchOwnership } from "@/lib/api";
import { formatShare } from "@/lib/format";
import { OwnershipSnapshot } from "@/lib/types";
import Skeleton from "./ui/Skeleton";

type Props = {
  symbol: string;
};

export default function OwnershipPreview({ symbol }: Props) {
  const [data, setData] = useState<OwnershipSnapshot | null>(null);

  useEffect(() => {
    setData(null);
    fetchOwnership(symbol)
      .then(setData)
      .catch(() => setData({ symbol, available: false }));
  }, [symbol]);

  if (!data) return <Skeleton className="h-10 w-full" />;
  if (!data.available) return <p className="text-sm text-faint">Non disponibile per {symbol}.</p>;

  const institutional = data.institutionsPercentHeld ?? 0;
  const insider = data.insidersPercentHeld ?? 0;
  const other = Math.max(0, 100 - institutional - insider);
  const topHolder = data.topHolders?.[0];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface">
        <div className="bg-accent" style={{ width: `${institutional}%` }} />
        <div className="bg-accent-ai" style={{ width: `${insider}%` }} />
        <div className="bg-faint/40" style={{ width: `${other}%` }} />
      </div>
      <p className="text-sm text-muted">
        <span className="font-mono text-foreground">{formatShare(institutional)}</span>{" "}
        in mano a istituzionali
        {topHolder && (
          <>
            {" "}
            — il maggiore è <span className="text-foreground">{topHolder.holder}</span>
          </>
        )}
      </p>
    </div>
  );
}
