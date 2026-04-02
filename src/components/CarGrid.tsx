import type { CarCardProps } from "@/components/CarCard";
import CarCard from "@/components/CarCard";

function carStableKey(car: CarCardProps, index: number) {
  if (car.encarCarId) return car.encarCarId;
  // seed/демо: один и тот же sourceUrl у нескольких карточек — ключ должен быть уникальным
  return `${car.brand}-${car.model}-${car.year ?? "y"}-${car.priceWon ?? "p"}-${index}`;
}

export default function CarGrid({ cars }: { cars: CarCardProps[] }) {
  return (
    <section aria-label="Список автомобилей">
      <div className="grid gap-4 sm:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {cars.map((car, index) => (
          <CarCard key={carStableKey(car, index)} {...car} />
        ))}
      </div>
    </section>
  );
}

