import { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { saveTelemetry } from "@/lib/store";
import { estimateRangeKm } from "@/lib/simulator";
import { DEFAULT_VEHICLE } from "@/lib/config";
import type { Telemetry } from "@/lib/types";

export const dynamic = "force-dynamic";

// POST /api/v1/telemetry — called by the dongle (thesis Fig. 3.3/3.5). Auth: x-api-key header.
// Accepts one packet or an array (for buffered SPI-flash records sent after reconnect).
// Packet: { vehicleId?, timestamp?, soc, voltage, current, temperature, lat, lng, soh?, power?, rangeKm? }
export async function POST(req: NextRequest) {
  const expected = process.env.DEVICE_API_KEY;
  if (!expected) return json({ error: "Server missing DEVICE_API_KEY" }, 500);
  if (req.headers.get("x-api-key") !== expected) return json({ error: "Invalid API key" }, 401);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: "Body must be JSON" }, 400); }
  const packets = Array.isArray(body) ? body : [body];
  if (packets.length === 0 || packets.length > 500) return json({ error: "Send 1–500 packets" }, 400);

  const rows: Telemetry[] = [];
  for (const [i, p] of packets.entries()) {
    const o = p as Record<string, unknown>;
    const req_ = ["soc", "voltage", "current", "temperature", "lat", "lng"] as const;
    for (const k of req_) if (typeof o[k] !== "number" || !Number.isFinite(o[k] as number))
      return json({ error: `Packet ${i}: "${k}" must be a number` }, 400);
    const soc = o.soc as number, voltage = o.voltage as number, current = o.current as number;
    if (soc < 0 || soc > 100) return json({ error: `Packet ${i}: soc must be 0–100` }, 400);
    const ts = o.timestamp ? new Date(String(o.timestamp)) : new Date();
    if (isNaN(ts.getTime())) return json({ error: `Packet ${i}: bad timestamp` }, 400);
    const soh = typeof o.soh === "number" ? o.soh : 100; // real SOH is computed server-side from charge cycles (§3.3.5)
    rows.push({
      vehicleId: typeof o.vehicleId === "string" ? o.vehicleId : DEFAULT_VEHICLE,
      timestamp: ts.toISOString(), soc, soh, voltage, current,
      temperature: o.temperature as number, lat: o.lat as number, lng: o.lng as number,
      power: typeof o.power === "number" ? o.power : Math.round(voltage * current * 100) / 100,
      rangeKm: typeof o.rangeKm === "number" ? o.rangeKm : estimateRangeKm(soc, soh),
      source: "dongle",
    });
  }
  await saveTelemetry(rows);
  return json({ ok: true, stored: rows.length }, 201);
}
