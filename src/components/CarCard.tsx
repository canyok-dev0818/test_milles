import CarCardImage from "@/components/CarCardImage";
import { formatMileageKm, formatPriceWon, clampText } from "@/lib/cars/format";

export type CarCardProps = {
  title: string;
  brand: string;
  model: string;
  encarCarId?: string;
  year: number | null;
  mileageKm: number | null;
  priceWon: number | null;
  imageUrl: string | null;
  sourceUrl: string;
};

export default function CarCard({
  title,
  brand,
  model,
  year,
  mileageKm,
  priceWon,
  imageUrl,
  sourceUrl,
}: CarCardProps) {
  const displayTitle =
    clampText(`${brand} ${model}`.trim(), 38) || clampText(title, 52) || "Автомобиль";

  return (
    <article className="group rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
      <a href={sourceUrl} target="_blank" rel="noreferrer" className="block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
          {imageUrl ? (
            <CarCardImage
              src={imageUrl}
              alt={displayTitle}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-400">
              Нет фото
            </div>
          )}
        </div>
      </a>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              {displayTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {year ? `${year} г.` : "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              {formatPriceWon(priceWon)}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Цена</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
          <span>Пробег</span>
          <span className="font-medium text-zinc-950 dark:text-zinc-50">
            {formatMileageKm(mileageKm)}
          </span>
        </div>

        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Перейти
        </a>
      </div>
    </article>
  );
}

