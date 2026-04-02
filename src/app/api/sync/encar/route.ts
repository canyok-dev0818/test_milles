import { prisma } from "@/lib/prisma";
import { syncEncarListings } from "@/lib/encar/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "1" || url.searchParams.get("force") === "true";

  const expectedKey = process.env.SYNC_API_KEY;
  const providedKey = req.headers.get("x-api-key");
  if (!expectedKey || expectedKey.length === 0) {
    return new Response(JSON.stringify({ error: "SYNC_API_KEY is not configured" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
  if (providedKey !== expectedKey) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const state = await prisma.syncState.findUnique({ where: { id: 1 } });
  const lastSyncAt = state?.lastSyncAt;

  if (!force && lastSyncAt) {
    const msSince = Date.now() - lastSyncAt.getTime();
    if (msSince < 24 * 60 * 60 * 1000) {
      return new Response(
        JSON.stringify({
          error: "Sync is throttled (1 time/day)",
          lastSyncAt: lastSyncAt.toISOString(),
        }),
        { status: 429, headers: { "content-type": "application/json" } }
      );
    }
  }

  const listUrl = process.env.ENCAR_LIST_URL ?? "https://car.encar.com/list/car?page=1";
  const pages = Number(process.env.ENCAR_PAGES ?? "1");
  const limit = Number(process.env.ENCAR_LIMIT ?? "24");
  const navigationTimeoutMs = Number(process.env.ENCAR_TIMEOUT_MS ?? "45000");

  const result = await syncEncarListings({
    listUrl,
    pages: Number.isFinite(pages) ? pages : 1,
    limit: Number.isFinite(limit) ? limit : 24,
    navigationTimeoutMs,
  });

  return Response.json({ ok: true, ...result });
}

