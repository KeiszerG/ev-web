"use client";
import { useCallback, useEffect, useState } from "react";
import type { Reservation, Station } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function Bookings() {
  const [stations, setStations] = useState<Station[]>([]);
  const [list, setList] = useState<Reservation[]>([]);
  const [stationId, setStationId] = useState("");
  const [connector, setConnector] = useState("");
  const [name, setName] = useState("");
  const [start, setStart] = useState(() => localInput(new Date(Date.now() + 3600_000)));
  const [dur, setDur] = useState(60);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  const load = useCallback(() => fetch("/api/v1/reservations").then((r) => r.json()).then(setList), []);
  useEffect(() => {
    fetch("/api/v1/charging-stations").then((r) => r.json()).then((s: Station[]) => {
      setStations(s); const first = s.find((x) => x.status !== "offline"); if (first) { setStationId(first.id); setConnector(first.connectors[0]); }
    });
    load();
  }, [load]);

  const st = stations.find((s) => s.id === stationId);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/v1/reservations", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stationId, connector, driverName: name, start: new Date(start).toISOString(), durationMin: dur }) });
    const j = await r.json();
    setMsg(r.ok ? { ok: true, t: `Booked ${j.stationName} on ${new Date(j.start).toLocaleString()}` } : { ok: false, t: j.error });
    if (r.ok) load();
  }
  async function cancel(id: string) { await fetch(`/api/v1/reservations/${id}`, { method: "DELETE" }); load(); }

  return (
    <>
      <h1>Charging bookings</h1>
      <div className="banner warn">Demo feature: reservations are outside the thesis scope (§3.4.3) and there is no payment. Bookings are stored in server memory.</div>
      <div className="split" style={{ gridTemplateColumns: undefined }}>
        <form className="card" onSubmit={submit}>
          <h2>New booking</h2>
          <label htmlFor="station">Station</label>
          <select id="station" value={stationId} onChange={(e) => { setStationId(e.target.value); setConnector(stations.find((s) => s.id === e.target.value)?.connectors[0] ?? ""); }}>
            {stations.map((s) => <option key={s.id} value={s.id} disabled={s.status === "offline"}>{s.name}{s.status === "offline" ? " (offline)" : ""}</option>)}
          </select>
          <div className="row">
            <div><label htmlFor="conn">Connector</label>
              <select id="conn" value={connector} onChange={(e) => setConnector(e.target.value)}>{st?.connectors.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label htmlFor="dur">Duration</label>
              <select id="dur" value={dur} onChange={(e) => setDur(+e.target.value)}>{[30, 60, 90, 120].map((d) => <option key={d} value={d}>{d} min</option>)}</select></div>
          </div>
          <label htmlFor="start">Start time</label>
          <input id="start" type="datetime-local" value={start} min={localInput(new Date())} onChange={(e) => setStart(e.target.value)} required />
          <label htmlFor="name">Driver name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="e.g. Juan Dela Cruz" />
          <p><button type="submit">Confirm booking</button></p>
          {msg && <div className={`banner ${msg.ok ? "ok" : "bad"}`} role="status">{msg.t}</div>}
        </form>
        <div className="card" style={{ overflowX: "auto" }}>
          <h2>Reservations</h2>
          {list.length === 0 ? <p className="mute">No bookings yet.</p> : (
            <table><thead><tr><th>Station</th><th>When</th><th>Min</th><th>Status</th><th /></tr></thead>
              <tbody>{list.map((r) => (
                <tr key={r.id}><td>{r.stationName}<div className="mute">{r.connector} · {r.driverName}</div></td>
                  <td>{new Date(r.start).toLocaleString()}</td><td>{r.durationMin}</td><td>{r.status}</td>
                  <td>{r.status === "confirmed" && <button className="ghost" onClick={() => cancel(r.id)}>Cancel</button>}</td></tr>))}</tbody></table>)}
        </div>
      </div>
    </>
  );
}
