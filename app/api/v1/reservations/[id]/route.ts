import { json } from "@/lib/api";
import { cancelReservation } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const r = await cancelReservation(params.id);
  return r ? json(r) : json({ error: "Not found" }, 404);
}
