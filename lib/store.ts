import type { Telemetry, Reservation } from "./types";
import { STATIONS } from "./stations";

// IN-MEMORY STORE. Fine for local dev and demos. On Vercel each serverless instance has its own
// memory, so data can vanish/diverge between requests. Swap these functions for MySQL/Postgres
// calls before real dongle data is relied on (see README + db/schema.sql). Keep the signatures.
const g = globalThis as unknown as { __ev?: { telemetry: Telemetry[]; reservations: Reservation[] } };
const db = (g.__ev ??= { telemetry: [], reservations: [] });

export async function saveTelemetry(rows: Telemetry[]) {
  db.telemetry.push(...rows);
  db.telemetry.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  if (db.telemetry.length > 5000) db.telemetry.splice(0, db.telemetry.length - 5000);
}
export async function latestTelemetry(vehicleId: string) {
  for (let i = db.telemetry.length - 1; i >= 0; i--) if (db.telemetry[i].vehicleId === vehicleId) return db.telemetry[i];
  return null;
}
export async function telemetryHistory(vehicleId: string, limit: number) {
  return db.telemetry.filter((t) => t.vehicleId === vehicleId).slice(-limit);
}
export async function listStations() { return STATIONS; }
export async function listReservations() { return [...db.reservations].sort((a, b) => a.start.localeCompare(b.start)); }
export async function addReservation(r: Reservation) { db.reservations.push(r); return r; }
export async function cancelReservation(id: string) {
  const r = db.reservations.find((x) => x.id === id);
  if (r) r.status = "cancelled";
  return r ?? null;
}
