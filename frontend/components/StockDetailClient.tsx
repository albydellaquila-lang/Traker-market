"use client";

import Link from "next/link";
import ForecastPanel from "@/components/ForecastPanel";
import OwnershipPanel from "@/components/OwnershipPanel";
import PriceChart from "@/components/PriceChart";
import SentimentPanel from "@/components/SentimentPanel";
import Card from "@/components/ui/Card";

type Props = {
  symbol: string;
};

export default function StockDetailClient({ symbol }: Props) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <Link href="/" className="text-sm text-accent hover:underline flex items-center gap-1">
            ← Dashboard
          </Link>
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span className="text-sm font-semibold font-mono">{symbol}</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 flex flex-col gap-6">
        <Card>
          <PriceChart symbol={symbol} />
        </Card>

        <Card title="Grandi investitori">
          <OwnershipPanel symbol={symbol} />
        </Card>

        <Card title="Sentiment news" accent="ai">
          <SentimentPanel symbol={symbol} />
        </Card>

        <Card title="Previsione" accent="ai">
          <ForecastPanel symbol={symbol} />
        </Card>
      </main>
    </div>
  );
}
