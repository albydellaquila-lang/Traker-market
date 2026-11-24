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

export type SectorPreset = {
  id: string;
  label: string;
  tickers: string[];
};
