// Recharts renders literal SVG attributes, and CSS custom properties are
// unreliable inside SVG presentation attributes (especially <stop stop-color>)
// across browsers - so chart colors are hardcoded here rather than reading
// the CSS variables in globals.css. Kept in sync with the dark palette there.
export const CHART_COLORS = {
  border: "#232832",
  faint: "#5c6578",
  surface: "#12151c",
  accent: "#5b8cff",
  accentAi: "#a78bfa",
  positive: "#22c55e",
  negative: "#f87171",
};
