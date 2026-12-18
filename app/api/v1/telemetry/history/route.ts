import { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { telemetryHistory } from "@/lib/store";
import { simulate } from "@/lib/simulator";
import { DEFAULT_VEHICLE } from "@/lib/config";
export const dynamic = "force-dynamic";

// GET /api/v1/telemetry/history?vehicleId=&limit=60
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const vehicleId = q.get("vehicleId") ?? DEFAULT_VEHICLE;
  const limit = Math.min(Math.max(Number(q.get("limit") ?? 60) || 60, 1), 500);
  const real = await telemetryHistory(vehicleId, limit);
  if (real.length >= 2 || process.env.ENABLE_SIMULATOR === "false") return json(real);
  const now = Date.now();
  return json(Array.from({ length: limit }, (_, i) => simulate(vehicleId, now - (limit - 1 - i) * 5000)));
}
