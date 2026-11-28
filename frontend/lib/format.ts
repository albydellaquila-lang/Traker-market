export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined) return "n/d";
  return new Intl.NumberFormat("it-IT", { notation: "compact", maximumFractionDigits: 1 }).format(
    value
  );
}

export function formatPrice(value: number | null | undefined, currency?: string | null): string {
  if (value === null || value === undefined) return "n/d";
  return `${value.toLocaleString("it-IT", { maximumFractionDigits: 2 })} ${currency ?? ""}`.trim();
}

// For deltas/changes, where the sign itself is meaningful (e.g. "+1.47%" today).
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return "n/d";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

// For absolute shares/quotas (e.g. "66.49% held") - a leading "+" there would
// misleadingly read as a change rather than a share of the total.
export function formatShare(value: number | null | undefined): string {
  if (value === null || value === undefined) return "n/d";
  return `${value.toFixed(2)}%`;
}

export function formatRelativeTime(unixSeconds: number): string {
  const diffMs = Date.now() - unixSeconds * 1000;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return "ora";
  if (diffHours < 24) return `${diffHours}h fa`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}g fa`;
}
