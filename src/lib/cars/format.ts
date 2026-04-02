export function formatMileageKm(mileageKm: number | null | undefined) {
  if (!mileageKm && mileageKm !== 0) return "—";
  return `${new Intl.NumberFormat("ko-KR").format(mileageKm)} km`;
}

export function formatPriceWon(priceWon: number | null | undefined) {
  if (!priceWon && priceWon !== 0) return "—";

  // Часто ENCAR показывает цены в KRW, удобнее в “만원”.
  const tenThousand = Math.floor(priceWon / 10000);
  if (priceWon >= 1000000) return `${new Intl.NumberFormat("ko-KR").format(tenThousand)}만원`;
  return `${new Intl.NumberFormat("ko-KR").format(priceWon)}원`;
}

export function clampText(s: string | null | undefined, maxLen: number) {
  const v = s?.trim() ?? "";
  if (!v) return "";
  if (v.length <= maxLen) return v;
  return `${v.slice(0, maxLen - 1)}…`;
}

