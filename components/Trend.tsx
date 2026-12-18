export default function Trend({ values, label, color = "var(--brand)", min, max }: { values: number[]; label: string; color?: string; min?: number; max?: number }) {
  if (values.length < 2) return <div className="mute">Waiting for data…</div>;
  const lo = min ?? Math.min(...values), hi = max ?? Math.max(...values), span = hi - lo || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 300},${70 - ((v - lo) / span) * 60 - 5}`).join(" ");
  return (
    <svg viewBox="0 0 300 70" role="img" aria-label={label} style={{ width: "100%", height: 90 }} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
