import { chromium } from "playwright";
import { prisma } from "@/lib/prisma";
import { extractCarDetailsFromPage } from "@/lib/encar/parse";
import type { EncarCarDraft } from "@/lib/encar/types";

type SyncOptions = {
  listUrl: string;
  pages: number;
  limit: number;
  navigationTimeoutMs?: number;
};

function withPageParam(listUrl: string, pageNumber: number) {
  try {
    const u = new URL(listUrl);
    u.searchParams.set("page", String(pageNumber));
    return u.toString();
  } catch {
    // Если URL “нестандартный” — просто вернем как есть.
    return listUrl;
  }
}

function getEncarCarIdFromUrl(url: string) {
  try {
    const u = new URL(url);
    return u.searchParams.get("carid") ?? "";
  } catch {
    return "";
  }
}

async function upsertDraft(draft: EncarCarDraft) {
  const existing = await prisma.carListing.findUnique({
    where: { encarCarId: draft.encarCarId },
    select: { id: true },
  });

  await prisma.carListing.upsert({
    where: { encarCarId: draft.encarCarId },
    create: {
      encarCarId: draft.encarCarId,
      title: draft.title,
      brand: draft.brand,
      model: draft.model,
      year: draft.year,
      mileageKm: draft.mileageKm,
      priceWon: draft.priceWon,
      imageUrl: draft.imageUrl,
      sourceUrl: draft.sourceUrl,
    },
    update: {
      title: draft.title,
      brand: draft.brand,
      model: draft.model,
      year: draft.year,
      mileageKm: draft.mileageKm,
      priceWon: draft.priceWon,
      imageUrl: draft.imageUrl,
      sourceUrl: draft.sourceUrl,
    },
  });

  return { inserted: !existing, updated: !!existing };
}

export async function syncEncarListings(options: SyncOptions) {
  const listUrl = options.listUrl;
  const pages = Math.max(1, options.pages);
  const limit = Math.max(1, options.limit);
  const navigationTimeoutMs = options.navigationTimeoutMs ?? 45_000;

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  });
  const page = await context.newPage();

  const detailUrls = new Set<string>();

  for (let p = 1; p <= pages; p++) {
    const pageUrl = withPageParam(listUrl, p);
    await page.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: navigationTimeoutMs });

    // На странице списка обычно есть ссылки вида ...?carid=123...
    const links = await page.$$eval("a[href]", (els) =>
      els
        .map((e) => e.getAttribute("href") || "")
        .filter(Boolean)
        .filter((href) => /carid=\d+/i.test(href))
        .slice(0, 250)
    );

    for (const href of links) {
      // Превращаем относительные ссылки в абсолютные.
      const resolved = new URL(href, listUrl).toString();
      detailUrls.add(resolved);
      if (detailUrls.size >= limit) break;
    }

    if (detailUrls.size >= limit) break;
  }

  const ordered = Array.from(detailUrls);
  const final = ordered.slice(0, limit);

  let inserted = 0;
  let updated = 0;

  for (let i = 0; i < final.length; i++) {
    const detailUrl = final[i];
    const encarCarId = getEncarCarIdFromUrl(detailUrl);
    if (!encarCarId) continue;

    await page.goto(detailUrl, { waitUntil: "domcontentloaded", timeout: navigationTimeoutMs });

    const draft = await extractCarDetailsFromPage(page);
    if (!draft.encarCarId) continue;

    const result = await upsertDraft(draft);
    if (result.inserted) inserted++;
    if (result.updated) updated++;

    // Небольшая пауза снижает риск блокировок.
    await page.waitForTimeout(800);
  }

  await prisma.syncState.upsert({
    where: { id: 1 },
    create: { id: 1, lastSyncAt: new Date() },
    update: { lastSyncAt: new Date() },
  });

  await browser.close();

  return { scraped: final.length, inserted, updated };
}

