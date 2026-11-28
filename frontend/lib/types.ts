export type SymbolSearchResult = {
  symbol: string;
  name: string | null;
  exchange: string | null;
};

export type Quote = {
  symbol: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string | null;
};

export type HistoryPoint = {
  date: string;
  close: number;
};

export type HistoryResponse = {
  symbol: string;
  range: string;
  points: HistoryPoint[];
};

export type MacroIndicator = {
  seriesId: string;
  label: string;
  date: string;
  value: number | null;
  previousValue: number | null;
};

export type MacroSnapshot = {
  configured: boolean;
  message: string | null;
  indicators: MacroIndicator[];
};

export type MacroHistoryPoint = {
  date: string;
  value: number;
};

export type MacroSeriesDetail = MacroIndicator & {
  history: MacroHistoryPoint[];
};

export type MacroCategoryGroup = {
  category: string;
  series: MacroSeriesDetail[];
};

export type MacroRegionGroup = {
  region: string;
  categories: MacroCategoryGroup[];
};

export type MacroDetail = {
  configured: boolean;
  message: string | null;
  regions: MacroRegionGroup[];
};

export type SectorPreset = {
  id: string;
  label: string;
  tickers: string[];
};

export type NewsArticle = {
  headline: string;
  source: string | null;
  url: string | null;
  datetime: number;
  sentimentLabel: "positive" | "negative" | "neutral";
  sentimentScore: number;
  sentimentSigned: number;
};

export type SentimentDay = {
  date: string;
  averageSentiment: number;
  articleCount: number;
};

export type SentimentSummary = {
  verdict: "positivo" | "negativo" | "misto";
  averageSentiment: number;
  positive: number;
  negative: number;
  neutral: number;
  total: number;
};

export type SentimentSnapshot = {
  configured: boolean;
  message: string | null;
  symbol: string;
  summary?: SentimentSummary;
  timeline: SentimentDay[];
  articles: NewsArticle[];
};

export type ForecastPoint = {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
};

export type ForecastBacktest = {
  windowDays: number;
  model: { mape: number; directionalAccuracyPct: number };
  naiveBaseline: { mape: number };
} | null;

export type ForecastVolatility = {
  annualizedPct: number;
  windowDays: number;
};

export type ForecastSnapshot = {
  configured: boolean;
  error: string | null;
  symbol?: string;
  asOfDate?: string;
  lastClose?: number;
  model?: string;
  horizonDays?: number;
  forecast?: ForecastPoint[];
  volatility?: ForecastVolatility;
  backtest?: ForecastBacktest;
  disclaimer: string;
};

export type ChatResponse = {
  configured: boolean;
  message: string | null;
  reply: string | null;
  remainingToday: number | null;
};

export type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export type InstitutionalHolder = {
  holder: string;
  pctHeld: number | null;
  shares: number | null;
  value: number | null;
  pctChange: number | null;
  dateReported: string | null;
};

export type InsiderTransaction = {
  insider: string;
  position: string | null;
  text: string | null;
  shares: number | null;
  value: number | null;
  date: string | null;
};

export type OwnershipSnapshot = {
  symbol: string;
  available: boolean;
  institutionsPercentHeld?: number | null;
  insidersPercentHeld?: number | null;
  topHolders?: InstitutionalHolder[];
  recentInsiderTransactions?: InsiderTransaction[];
};

export type SymbolOverview = {
  symbol: string;
  available: boolean;
  dayLow?: number | null;
  dayHigh?: number | null;
  yearLow?: number | null;
  yearHigh?: number | null;
  marketCap?: number | null;
  averageVolume?: number | null;
  yearChangePct?: number | null;
  fiftyDayAverage?: number | null;
  twoHundredDayAverage?: number | null;
  currency?: string | null;
};
