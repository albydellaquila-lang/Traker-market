import { Suspense } from "react";
import StockDetailClient from "@/components/StockDetailClient";

type Props = {
  params: Promise<{ symbol: string }>;
};

export default function StockDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <StockDetailResolved params={params} />
    </Suspense>
  );
}

async function StockDetailResolved({ params }: Props) {
  const { symbol } = await params;
  return <StockDetailClient symbol={decodeURIComponent(symbol).toUpperCase()} />;
}
