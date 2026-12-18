import { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { latestTelemetry } from "@/lib/store";
import { simulate } from "@/lib/simulator";
import { DEFAULT_VEHICLE, STALE_MS } from "@/lib/config";
export const dynamic = "force-dynamic";

// GET /api/v1/telemetry/latest?vehicleId=ebike-001
// Returns the dongle's latest reading if fresh; otherwise simulated data (clearly labelled via `source`).
export async function GET(req: NextRequest) {
  const vehicleId = req.nextUrl.searchParams.get("vehicleId") ?? DEFAULT_VEHICLE;
  const real = await latestTelemetry(vehicleId);
  if (real && Date.now() - new Date(real.timestamp).getTime() < STALE_MS) return json(real);
  if (process.env.ENABLE_SIMULATOR === "false") return json({ error: "No recent dongle data", last: real }, 404);
  return json(simulate(vehicleId));
}
