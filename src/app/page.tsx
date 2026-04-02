import CarGrid from "@/components/CarGrid";
import { seedCars } from "@/lib/cars/seed";
import { getLatestCars } from "@/lib/cars/queries";

export const revalidate = 600; // раз в 10 минут, чтобы карточки не “дёргались”

export default async function Home() {
  const limit = 24;
  const cars = await getLatestCars(limit);

  const cards =
    cars.length > 0
      ? cars.map((c) => ({
          title: c.title,
          brand: c.brand,
          model: c.model,
          year: c.year,
          mileageKm: c.mileageKm,
          priceWon: c.priceWon,
          imageUrl: c.imageUrl,
          sourceUrl: c.sourceUrl,
          encarCarId: c.encarCarId,
        }))
      : seedCars;

  return (
    <div className="flex flex-col flex-1">
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-black" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-widest text-zinc-500 dark:text-zinc-400">
                PODBOR / ENCAR
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
                Подборка авто с ENCAR
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Карточки обновляются автоматически: парсер собирает параметры (год, пробег, цена) и фото, затем лендинг
                показывает актуальные объявления.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white/60 px-4 py-3 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Обновление</div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400">Раз в сутки</div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-14 pt-8 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Список автомобилей</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {cars.length > 0 ? `${cars.length} шт.` : "демо"}
          </p>
        </div>

        <div className="mt-6">
          <CarGrid cars={cards} />
        </div>
      </main>
    </div>
  );
}
