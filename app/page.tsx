"use client";
import { useEffect, useState } from "react";
import Gauge from "@/components/Gauge";
import Trend from "@/components/Trend";
import type { Telemetry } from "@/lib/types";
import { SOC_HIGH, SOC_LOW } from "@/lib/config";

export default function Dashboard() {
  const [t, setT] = useState<Telemetry | null>(null);
  const [hist, setHist] = useState<Telemetry[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let live = true;
    const tick = async () => {
      try {
        const [a, b] = await Promise.all([fetch("/api/v1/telemetry/latest"), fetch("/api/v1/telemetry/history?limit=60")]);
        if (!a.ok) throw new Error("No recent data from the dongle");
        const latest = await a.json(), h = await b.json();
        if (live) { setT(latest); setHist(h); setErr(""); }
      } catch (e) { if (live) setErr((e as Error).message); }
    };
    tick();
    const id = setInterval(tick, 2000);
    return () => { live = false; clearInterval(id); };
  }, []);

  if (!t) return <p>{err || "Loading telemetry…"}</p>;
  const alert = t.soc < SOC_LOW
    ? { c: "bad", m: `Battery low — charge now (${t.soc.toFixed(0)}% < ${SOC_LOW}%)` }
    : t.soc > SOC_HIGH
    ? { c: "warn", m: `Battery at optimal limit — consider stopping charge to protect lifespan (${t.soc.toFixed(0)}% > ${SOC_HIGH}%)` }
    : null;
  const hot = t.temperature >= 45;

  return (
    <>
      <h1>Battery health dashboard <span className={`pill ${t.source === "dongle" ? "live" : "sim"}`}>{t.source === "dongle" ? "Live dongle" : "Simulated data"}</span></h1>
      {alert && <div className={`banner ${alert.c}`} role="alert">{alert.m}</div>}
      {hot && <div className="banner bad" role="alert">Pack temperature high: {t.temperature.toFixed(1)} °C</div>}
      {!alert && !hot && <div className="banner ok">Battery is in the healthy {SOC_LOW}–{SOC_HIGH}% window.</div>}
      <div className="grid">
        <div className="card" style={{ display: "grid", placeItems: "center" }}><Gauge value={t.soc} /></div>
        <div className="card"><h2>Estimated range</h2><div className="big">{t.rangeKm.toFixed(1)}<span className="unit">km</span></div><div className="mute">Simplified energy model</div></div>
        <div className="card"><h2>State of Health</h2><div className="big">{t.soh.toFixed(1)}<span className="unit">%</span></div><div className="mute">Measured ÷ nominal capacity</div></div>
        <div className="card"><h2>Pack voltage</h2><div className="big">{t.voltage.toFixed(1)}<span className="unit">V</span></div></div>
        <div className="card"><h2>Current draw</h2><div className="big">{t.current.toFixed(1)}<span className="unit">A</span></div><div className="mute">Power {t.power.toFixed(0)} W</div></div>
        <div className="card"><h2>Pack temperature</h2><div className="big" style={{ color: hot ? "var(--bad)" : undefined }}>{t.temperature.toFixed(1)}<span className="unit">°C</span></div></div>
      </div>
      <div className="grid" style={{ marginTop: 14 }}>
        <div className="card"><h2>SOC trend</h2><Trend values={hist.map((x) => x.soc)} label="SOC trend" min={0} max={100} /></div>
        <div className="card"><h2>SOH trend</h2><Trend values={hist.map((x) => x.soh)} label="SOH trend" color="var(--warn)" /></div>
        <div className="card"><h2>Pack temperature trend</h2><Trend values={hist.map((x) => x.temperature)} label="Temperature trend" color="var(--bad)" /></div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Latest reading</h2>
        <div className="mute">Vehicle {t.vehicleId} · {new Date(t.timestamp).toLocaleTimeString()} · GPS {t.lat.toFixed(5)}, {t.lng.toFixed(5)}</div>
      </div>
    </>
  );
}
