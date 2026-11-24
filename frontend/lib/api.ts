import { HistoryResponse, MacroSnapshot, Quote, SentimentSnapshot } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function fetchQuotes(tickers: string[]): Promise<Quote[]> {
  if (tickers.length === 0) return [];
  const res = await fetch(
    `${API_URL}/api/prices/quotes?tickers=${encodeURIComponent(tickers.join(","))}`
  );
  if (!res.ok) throw new Error(`Errore nel caricamento prezzi (${res.status})`);
  return res.json();
}

export async function fetchHistory(symbol: string, range = "1mo"): Promise<HistoryResponse> {
  const res = await fetch(
    `${API_URL}/api/prices/history?symbol=${encodeURIComponent(symbol)}&range=${range}`
  );
  if (!res.ok) throw new Error(`Errore nel caricamento storico (${res.status})`);
  return res.json();
}

export async function fetchMacroSnapshot(): Promise<MacroSnapshot> {
  const res = await fetch(`${API_URL}/api/macro/snapshot`);
  if (!res.ok) throw new Error(`Errore nel caricamento dati macro (${res.status})`);
  return res.json();
}

export async function fetchSentiment(symbol: string, days = 7): Promise<SentimentSnapshot> {
  const res = await fetch(`${API_URL}/api/sentiment/${encodeURIComponent(symbol)}?days=${days}`);
  if (!res.ok) throw new Error(`Errore nel caricamento sentiment (${res.status})`);
  return res.json();
}
