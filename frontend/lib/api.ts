import {
  ChatResponse,
  ForecastSnapshot,
  HistoryResponse,
  MacroDetail,
  MacroSnapshot,
  OwnershipSnapshot,
  Quote,
  SentimentSnapshot,
  SymbolOverview,
  SymbolSearchResult,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function fetchQuotes(tickers: string[]): Promise<Quote[]> {
  if (tickers.length === 0) return [];
  const res = await fetch(
    `${API_URL}/api/prices/quotes?tickers=${encodeURIComponent(tickers.join(","))}`
  );
  if (!res.ok) throw new Error(`Errore nel caricamento prezzi (${res.status})`);
  return res.json();
}

export async function searchSymbols(query: string): Promise<SymbolSearchResult[]> {
  if (query.trim().length < 2) return [];
  const res = await fetch(`${API_URL}/api/prices/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Errore nella ricerca (${res.status})`);
  return res.json();
}

export async function fetchHistory(symbol: string, range = "1mo"): Promise<HistoryResponse> {
  const res = await fetch(
    `${API_URL}/api/prices/history?symbol=${encodeURIComponent(symbol)}&range=${range}`
  );
  if (!res.ok) throw new Error(`Errore nel caricamento storico (${res.status})`);
  return res.json();
}

export async function fetchOverview(symbol: string): Promise<SymbolOverview> {
  const res = await fetch(`${API_URL}/api/prices/overview/${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`Errore nel caricamento overview (${res.status})`);
  return res.json();
}

export async function fetchOwnership(symbol: string): Promise<OwnershipSnapshot> {
  const res = await fetch(`${API_URL}/api/prices/ownership/${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`Errore nel caricamento ownership (${res.status})`);
  return res.json();
}

export async function fetchMacroDetail(): Promise<MacroDetail> {
  const res = await fetch(`${API_URL}/api/macro/detail`);
  if (!res.ok) throw new Error(`Errore nel caricamento dettaglio macro (${res.status})`);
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

export async function fetchForecast(symbol: string, horizon = 5): Promise<ForecastSnapshot> {
  const res = await fetch(
    `${API_URL}/api/forecast/${encodeURIComponent(symbol)}?horizon=${horizon}`
  );
  if (!res.ok) throw new Error(`Errore nel caricamento previsione (${res.status})`);
  return res.json();
}

export async function sendChatMessage(
  message: string,
  symbol: string | null,
  basket: string[]
): Promise<ChatResponse> {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, symbol, basket }),
  });
  if (res.status === 429) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail ?? "Limite giornaliero di messaggi raggiunto.");
  }
  if (!res.ok) throw new Error(`Errore nella chat (${res.status})`);
  return res.json();
}
