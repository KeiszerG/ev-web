import { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { addReservation, listReservations, listStations } from "@/lib/store";
import { DEFAULT_VEHICLE } from "@/lib/config";
export const dynamic = "force-dynamic";

export async function GET() { return json(await listReservations()); }

// POST { stationId, connector, driverName, start (ISO), durationMin }
export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "Body must be JSON" }, 400); }
  const station = (await listStations()).find((s) => s.id === b.stationId);
  if (!station) return json({ error: "Unknown station" }, 404);
  if (station.status === "offline") return json({ error: "Station is offline" }, 409);
  if (typeof b.connector !== "string" || !station.connectors.includes(b.connector)) return json({ error: "Connector not available at this station" }, 400);
  const name = String(b.driverName ?? "").trim();
  if (!name || name.length > 80) return json({ error: "Driver name required (max 80 chars)" }, 400);
  const start = new Date(String(b.start));
  const dur = Number(b.durationMin);
  if (isNaN(start.getTime()) || start.getTime() < Date.now() - 60_000) return json({ error: "Start must be a future time" }, 400);
  if (![30, 60, 90, 120].includes(dur)) return json({ error: "Duration must be 30, 60, 90 or 120 minutes" }, 400);

  // Conflict check: confirmed bookings overlapping this window must be fewer than the station's ports.
  const end = start.getTime() + dur * 60_000;
  const overlapping = (await listReservations()).filter((r) => r.stationId === station.id && r.status === "confirmed" &&
    new Date(r.start).getTime() < end && new Date(r.start).getTime() + r.durationMin * 60_000 > start.getTime());
  if (overlapping.length >= station.ports) return json({ error: "No free port in that time window" }, 409);

  const r = await addReservation({
    id: "rs-" + Math.random().toString(36).slice(2, 9), stationId: station.id, stationName: station.name,
    connector: b.connector, vehicleId: DEFAULT_VEHICLE, driverName: name, start: start.toISOString(),
    durationMin: dur, status: "confirmed", createdAt: new Date().toISOString(),
  });
  return json(r, 201);
}
