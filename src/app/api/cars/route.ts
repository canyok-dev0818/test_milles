import { getLatestCars } from "@/lib/cars/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limitRaw = url.searchParams.get("limit");
  const limit = limitRaw ? Math.max(1, Math.min(200, Number(limitRaw) || 24)) : 24;

  const cars = await getLatestCars(limit);
  return Response.json({ cars });
}

