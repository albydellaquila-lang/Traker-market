const FEATURES = [
  { label: "Dati live", accent: false },
  { label: "Sentiment AI", accent: true },
  { label: "Previsioni con backtest onesto", accent: true },
  { label: "Assistente AI", accent: true },
];

export default function Hero() {
  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-border p-8 sm:p-10"
      style={{
        backgroundImage:
          "radial-gradient(650px circle at 8% 15%, rgba(167, 139, 250, 0.25), transparent 60%), " +
          "radial-gradient(650px circle at 95% 85%, rgba(91, 140, 255, 0.2), transparent 60%)",
        backgroundColor: "var(--surface)",
      }}
    >
      <div className="relative max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-3">
          Il mercato, letto da un&apos;AI che non inventa i numeri.
        </h1>
        <p className="text-muted text-base mb-6">
          Prezzi live, sentiment delle news, previsioni con backtest onesto e un assistente che
          risponde solo sui dati che vedi in pagina — per leggere un titolo o un settore in un
          colpo d&apos;occhio. Non è consulenza finanziaria.
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {FEATURES.map((f) => (
            <span
              key={f.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-hover px-3 py-1 text-xs font-medium"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${f.accent ? "bg-accent-ai" : "bg-accent"}`}
              />
              {f.label}
            </span>
          ))}
        </div>

        <p className="text-sm text-faint flex items-center gap-1.5">
          Inizia scegliendo un settore o un titolo qui sotto
          <span aria-hidden>↓</span>
        </p>
      </div>
    </section>
  );
}
