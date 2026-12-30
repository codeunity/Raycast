// Raycast exposes only title and subtitle. Approximate their widths using
// NSFont.menuFont at 13 pt, including proportional digits and progress glyphs.
const widths: Record<string, number> = {
  0: 8.11,
  1: 5.95,
  2: 7.77,
  3: 8.07,
  4: 8.29,
  5: 7.96,
  6: 8.2,
  7: 7.33,
  8: 8.23,
  9: 8.2,
  "-": 6.06,
  "%": 11.95,
  " ": 3.58,
  H: 9.57,
  o: 7.6,
  u: 7.51,
  r: 4.88,
  D: 9.37,
  a: 7.1,
  y: 6.98,
  d: 7.91,
  h: 7.57,
  m: 11.24,
  i: 3,
  n: 7.5,
  "/": 3.88,
  N: 9.6,
  A: 9,
};
function width(text: string) {
  return Array.from(text).reduce((sum, c) => sum + (widths[c] ?? 7), 0);
}
function pad(points: number) {
  return (
    "\u2007".repeat(Math.floor(points / 8.11)) +
    "\u200a".repeat(Math.round((points % 8.11) / 0.838))
  );
}
export function alignRows(
  rows: { label: string; bar: string; usage: string; time: string }[],
) {
  const labels = Math.max(0, ...rows.map((r) => width(r.label)));
  const percentages = Math.max(0, ...rows.map((r) => width(r.usage)));
  const times = Math.max(0, ...rows.map((r) => width(r.time)));
  return rows.map(({ label, bar, usage, time }) => ({
    title:
      label +
      "  " +
      pad(labels - width(label)) +
      bar +
      "  " +
      pad(percentages - width(usage)) +
      usage,
    subtitle: "↻ " + pad(times - width(time)) + time,
  }));
}
