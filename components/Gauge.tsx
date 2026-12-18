// SOC gauge with zones from thesis §3.5.1: green 20–80, yellow 10–20 & 80–90, red <10 & >90.
export function socColor(s: number) {
  if (s < 10 || s > 90) return "var(--bad)";
  if (s < 20 || s > 80) return "var(--warn)";
  return "var(--ok)";
}
export default function Gauge({ value }: { value: number }) {
  const r = 70, c = 2 * Math.PI * r, arc = c * 0.75; // 270° dial
  const v = Math.max(0, Math.min(100, value));
  return (
    <svg viewBox="0 0 180 160" role="img" aria-label={`State of charge ${v.toFixed(0)} percent`} style={{ width: "100%", maxWidth: 260 }}>
      <g transform="rotate(135 90 90)" fill="none" strokeWidth="14" strokeLinecap="round">
        <circle cx="90" cy="90" r={r} stroke="var(--line)" strokeDasharray={`${arc} ${c}`} />
        <circle cx="90" cy="90" r={r} stroke={socColor(v)} strokeDasharray={`${(arc * v) / 100} ${c}`} style={{ transition: "stroke-dasharray .6s" }} />
      </g>
      <text x="90" y="92" textAnchor="middle" fontSize="38" fontWeight="700" fill="var(--ink)">{v.toFixed(0)}%</text>
      <text x="90" y="114" textAnchor="middle" fontSize="12" fill="var(--mute)">State of Charge</text>
    </svg>
  );
}
