import { json } from "@/lib/api";
import { listStations } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET() { return json(await listStations()); }
