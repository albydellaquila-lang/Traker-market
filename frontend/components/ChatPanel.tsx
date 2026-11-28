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
  }, [messages, loading]);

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
    return <p className="text-sm text-faint">{notConfigured}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto rounded-lg bg-surface-hover p-3">
        {messages.length === 0 && (
          <p className="text-sm text-faint">
            Chiedi qualcosa sui dati live del paniere o di{" "}
            <span className="font-mono">{symbol ?? "nessun titolo selezionato"}</span>: prezzi,
            sentiment, previsione o contesto macro.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm rounded-lg px-3 py-2 max-w-[90%] ${
              m.role === "user"
                ? "self-end bg-accent text-white"
                : "self-start bg-surface border border-border"
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="self-start flex items-center gap-1 rounded-lg bg-surface border border-border px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-ai animate-bounce [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent-ai animate-bounce [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent-ai animate-bounce" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Es: come sta andando il paniere oggi?"
          className="flex-1 rounded-md border border-border bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-md bg-accent text-white px-4 py-2 text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
        >
          Invia
        </button>
      </form>

      {error && <p className="text-xs text-negative">{error}</p>}
      {remaining !== null && (
        <p className="text-xs text-faint">Messaggi rimanenti oggi: {remaining}</p>
      )}
      <p className="text-xs text-faint italic">
        Risponde solo in base ai dati live mostrati in dashboard. Non è consulenza finanziaria.
      </p>
    </div>
  );
}
