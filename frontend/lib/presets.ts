import { SectorPreset } from "./types";

export const SECTOR_PRESETS: SectorPreset[] = [
  { id: "ai-tech", label: "AI & Tech", tickers: ["AAPL", "MSFT", "GOOGL", "NVDA"] },
  { id: "semiconductors", label: "Semiconduttori", tickers: ["NVDA", "AMD", "TSM", "ASML"] },
  { id: "energy", label: "Energia", tickers: ["XOM", "CVX", "NEE", "SHEL"] },
  { id: "finance", label: "Finanza", tickers: ["JPM", "GS", "BRK-B", "V"] },
  { id: "healthcare", label: "Healthcare", tickers: ["JNJ", "PFE", "UNH", "LLY"] },
];

export const DEFAULT_PRESET_ID = "ai-tech";
export const BASKET_STORAGE_KEY = "ai-market-tracker:basket";
