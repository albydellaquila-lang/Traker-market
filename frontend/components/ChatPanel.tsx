"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { sendChatMessage } from "@/lib/api";
import { ChatMessage } from "@/lib/types";

type Props = {
  symbol: string | null;
  basket: string[];
};

export default function ChatPanel({ symbol, basket }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await sendChatMessage(text, symbol, basket);
      if (!res.configured) {
        setNotConfigured(res.message);
        return;
      }
      setRemaining(res.remainingToday);
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply ?? "" }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (notConfigured) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">{notConfigured}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto rounded-md border border-zinc-200 dark:border-zinc-800 p-3">
        {messages.length === 0 && (
          <p className="text-sm text-zinc-400">
            Chiedi qualcosa sui dati live del paniere o del titolo selezionato (
            {symbol ?? "nessuno"}).
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm rounded-md px-3 py-2 max-w-[90%] ${
              m.role === "user"
                ? "self-end bg-blue-100 dark:bg-blue-900/40"
                : "self-start bg-zinc-100 dark:bg-zinc-800"
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && <p className="text-sm text-zinc-400 self-start">Sto pensando...</p>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Es: come sta andando il paniere oggi?"
          className="flex-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-md bg-blue-600 text-white px-4 py-2 text-sm disabled:opacity-50"
        >
          Invia
        </button>
      </form>

      {error && <p className="text-xs text-red-600">{error}</p>}
      {remaining !== null && (
        <p className="text-xs text-zinc-400">Messaggi rimanenti oggi: {remaining}</p>
      )}
      <p className="text-xs text-zinc-400 italic">
        Risponde solo in base ai dati live mostrati in dashboard. Non è consulenza finanziaria.
      </p>
    </div>
  );
}
