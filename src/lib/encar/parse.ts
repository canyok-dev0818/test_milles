import type { Page } from "playwright";
import type { EncarCarDraft } from "@/lib/encar/types";

function digitsOnly(input: string) {
  return input.replace(/[^\d]/g, "");
}

function parseYearMaybe(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) {
    return value >= 100 ? value : value + 2000;
  }
  const s = String(value).trim();
  const yearDigits = digitsOnly(s);
  if (!yearDigits) return null;
  const n = Number(yearDigits);
  if (!Number.isFinite(n)) return null;
  if (n >= 100) return n;
  return n + 2000;
}

function parseMileageKmMaybe(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const s = String(value);
  const n = Number(digitsOnly(s));
  return Number.isFinite(n) ? n : null;
}

function parsePriceWonMaybe(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);

  const s = String(value).replace(/\s+/g, "");
  const digits = digitsOnly(s);
  if (!digits) return null;

  const n = Number(digits);
  if (!Number.isFinite(n)) return null;

  if (s.includes("만원")) return n * 10000;
  return n;
}

function firstNonEmpty(...values: Array<string | null | undefined>) {
  for (const v of values) {
    const s = v?.trim();
    if (s) return s;
  }
  return null;
}

function tryParseJson(text: string): unknown | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function walkJson(node: unknown, visitor: (value: unknown) => void) {
  if (node == null) return;
  if (Array.isArray(node)) {
    for (const item of node) walkJson(item, visitor);
    return;
  }
  if (typeof node === "object") {
    visitor(node);
    for (const v of Object.values(node as Record<string, unknown>)) {
      walkJson(v, visitor);
    }
  }
}

export async function extractCarDetailsFromPage(page: Page): Promise<EncarCarDraft> {
  const url = new URL(page.url());
  const encarCarId =
    url.searchParams.get("carid") ||
    url.searchParams.get("carId") ||
    url.searchParams.get("id") ||
    "";

  const sourceUrl = page.url();

  const ogTitle = await page
    .locator('meta[property="og:title"]')
    .first()
    .getAttribute("content")
    .catch(() => null);
  const h1Title = await page.locator("h1").first().innerText().catch(() => null);

  const title = firstNonEmpty(h1Title, ogTitle) ?? "Encar car";

  const ogImage = await page
    .locator('meta[property="og:image"]')
    .first()
    .getAttribute("content")
    .catch(() => null);

  // Попробуем достать поля из JSON-LD (часто есть на таких страницах).
  const jsonLdScripts = await page.$$eval(
    'script[type="application/ld+json"]',
    (els) => els.map((e) => e.textContent).filter(Boolean)
  );

  const jsonLdObjects = jsonLdScripts.map((t) => tryParseJson(t)).filter(Boolean);

  let brand: string | null = null;
  let model: string | null = null;
  let year: number | null = null;
  let mileageKm: number | null = null;
  let priceWon: number | null = null;
  let imageUrl: string | null = ogImage ?? null;

  for (const obj of jsonLdObjects) {
    walkJson(obj, (value) => {
      if (!value || typeof value !== "object") return;

      const v = value as Record<string, unknown>;

      // Brand / model
      if (!brand) {
        const b = v["brand"];
        if (b && typeof b === "object") {
          const bn = (b as Record<string, unknown>)["name"];
          if (typeof bn === "string" && bn.trim()) brand = bn.trim();
        }
      }
      if (!model) {
        const m = v["model"];
        if (m && typeof m === "object") {
          const mn = (m as Record<string, unknown>)["name"];
          if (typeof mn === "string" && mn.trim()) model = mn.trim();
        } else if (typeof m === "string" && m.trim()) {
          model = m.trim();
        }
      }

      // Year
      if (year == null) {
        year =
          parseYearMaybe(v["vehicleYear"]) ??
          parseYearMaybe(v["productionDate"]) ??
          parseYearMaybe(v["vehicleModelDate"]) ??
          year;
      }

      // Mileage
      if (mileageKm == null) {
        const mo = v["mileageFromOdometer"] ?? v["mileage"] ?? v["odometer"];
        if (typeof mo === "object" && mo) {
          const val = (mo as Record<string, unknown>)["value"] ?? (mo as Record<string, unknown>)["value"];
          mileageKm = parseMileageKmMaybe(val) ?? mileageKm;
        } else {
          mileageKm = parseMileageKmMaybe(mo) ?? mileageKm;
        }
      }

      // Price
      if (priceWon == null) {
        const offers = v["offers"];
        if (offers && typeof offers === "object") {
          const p = (offers as Record<string, unknown>)["price"];
          priceWon = parsePriceWonMaybe(p) ?? priceWon;
        }
        if (priceWon == null) {
          priceWon = parsePriceWonMaybe(v["price"]) ?? priceWon;
        }
      }

      // Image
      if (!imageUrl) {
        const img = v["image"];
        if (typeof img === "string" && img.trim()) imageUrl = img.trim();
        if (Array.isArray(img) && typeof img[0] === "string") imageUrl = img[0] as string;
      }
    });
  }

  // Если JSON-LD не дал часть полей — попробуем по тексту страницы.
  let fallbackText: string | null = null;
  const needTextFallback =
    brand == null || model == null || year == null || mileageKm == null || priceWon == null;
  if (needTextFallback) {
    fallbackText = await page.locator("body").innerText().catch(() => null);
  }

  const text = fallbackText ?? "";

  const yearMatch =
    year == null ? text.match(/연식\s*[:：]?\s*(\d{4}|\d{2})년/) : null;
  if (year == null && yearMatch?.[1]) {
    year = parseYearMaybe(yearMatch[1]);
  }

  const mileageMatch =
    mileageKm == null
      ? text.match(/주행거리\s*[:：]?\s*([\d,]+)\s*km/i) ??
        text.match(/주행거리\s*[:：]?\s*([\d,]+)/i)
      : null;
  if (mileageKm == null && mileageMatch?.[1]) {
    mileageKm = parseMileageKmMaybe(mileageMatch[1]);
  }

  const priceMatch =
    priceWon == null
      ? text.match(/가격\s*[:：]?\s*([\d,]+)\s*만원/) ??
        text.match(/가격\s*[:：]?\s*([\d,]+)\s*원/) ??
        text.match(/가격\s*[:：]?\s*([\d,]+)/)
      : null;
  if (priceWon == null && priceMatch?.[1]) {
    priceWon = parsePriceWonMaybe(priceMatch[0]);
    if (priceWon == null) priceWon = parsePriceWonMaybe(priceMatch[1]);
  }

  // Эвристика из title, если бренд/модель не найдены.
  if (brand == null || model == null) {
    const parts = title
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean);
    if (brand == null && parts[0]) brand = parts[0];
    if (model == null && parts.length >= 2) model = parts.slice(1, 3).join(" ");
  }

  return {
    encarCarId,
    title,
    brand: brand ?? "—",
    model: model ?? "—",
    year,
    mileageKm,
    priceWon,
    imageUrl: imageUrl ?? null,
    sourceUrl,
  };
}

