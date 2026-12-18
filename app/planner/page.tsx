"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Station, Telemetry } from "@/lib/types";
import { haversineKm } from "@/lib/geo";
import { SOC_ADVISORY } from "@/lib/config";

const PlannerMap = dynamic(() => import("@/components/PlannerMap"), { ssr: false, loading: () => <div className="map card">Loading map…</div> });
const DOT = { available: "var(--ok)", limited: "var(--warn)", offline: "#8a8f8c" } as const;

export default function Planner() {
  const [t, setT] = useState<Telemetry | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [route, setRoute] = useState<{ pts: [number, number][]; km: number; min: number } | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => { fetch("/api/v1/charging-stations").then((r) => r.json()).then(setStations); }, []);
  useEffect(() => {
    const tick = () => fetch("/api/v1/telemetry/latest").then((r) => (r.ok ? r.json() : null)).then((d) => d && setT(d)).catch(() => {});
    tick(); const id = setInterval(tick, 5000); return () => clearInterval(id);
  }, []);

  const me = t ? { lat: t.lat, lng: t.lng } : null;
  const low = !!t && t.soc < SOC_ADVISORY;
  // SOC-aware logic (thesis §3.5.2): below 30% prioritise nearest *available* stations.
  const ranked = useMemo(() => {
    const withD = stations.map((s) => ({ s, d: me ? haversineKm(me, s) : 0 }));
    const usable = (x: { s: Station }) => x.s.status !== "offline";
    return withD.sort((a, b) => low
      ? Number(usable(b)) - Number(usable(a)) || Number(a.s.status !== "available") - Number(b.s.status !== "available") || a.d - b.d
      : a.d - b.d);
  }, [stations, me?.lat, me?.lng, low]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSelect = useCallback((id: string) => { setSel(id); setRoute(null); setMsg(""); }, []);
  const chosen = ranked.find((x) => x.s.id === sel);

  async function plan() {
    if (!me || !chosen) return;
    setMsg("Calculating route…");
    try {
      // Public OSRM demo server: fine for a prototype; use your own OSRM/Google Directions for production.
      const u = `https://router.project-osrm.org/route/v1/driving/${me.lng},${me.lat};${chosen.s.lng},${chosen.s.lat}?overview=full&geometries=geojson`;
      const j = await (await fetch(u)).json();
      const r = j.routes?.[0]; if (!r) throw new Error("no route");
      setRoute({ pts: r.geometry.coordinates.map((c: number[]) => [c[1], c[0]]), km: r.distance / 1000, min: r.duration / 60 });
      setMsg("");
    } catch {
      const km = haversineKm(me, chosen.s);
      setRoute({ pts: [[me.lat, me.lng], [chosen.s.lat, chosen.s.lng]], km, min: (km / 25) * 60 });
      setMsg("Road routing unavailable — showing straight-line estimate.");
    }
  }
  const reachable = t && route ? route.km <= t.rangeKm : null;

  return (
    <>
      <h1>Route planner</h1>
      {t && low && <div className="banner bad" role="alert">SOC is {t.soc.toFixed(0)}% — nearest available stations are listed first. Charge soon.</div>}
      <div className="split">
        <PlannerMap me={me} stations={stations} selectedId={sel} route={route?.pts ?? null} onSelect={onSelect} />
        <div className="card">
          <h2>Stations near you {t && <span className="mute">· range {t.rangeKm.toFixed(1)} km</span>}</h2>
          <div className="stationList">
            {ranked.map(({ s, d }) => (
              <button key={s.id} className={`st ${s.id === sel ? "sel" : ""}`} onClick={() => onSelect(s.id)}>
                <b><span className="dot" style={{ background: DOT[s.status] }} />{s.name}</b>
                <div className="mute">{me ? `${d.toFixed(1)} km · ` : ""}{s.status} · {s.powerKw} kW · {s.connectors.join(", ")}</div>
              </button>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>
            <button disabled={!chosen || chosen.s.status === "offline"} onClick={plan}>Get route</button>{" "}
            {chosen && chosen.s.status !== "offline" && <a className="btn ghost" href="/bookings">Book a slot</a>}
          </div>
          {msg && <p className="mute">{msg}</p>}
          {route && <p><b>{route.km.toFixed(1)} km · ~{Math.round(route.min)} min</b>{reachable !== null && (reachable ? " — within your estimated range ✅" : " — ⚠️ beyond your estimated range")}</p>}
        </div>
      </div>
    </>
  );
}
