import type { CarCardProps } from "@/components/CarCard";

function demoCover(label: string, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <text x="400" y="290" text-anchor="middle" fill="rgba(255,255,255,0.92)" font-family="system-ui,Segoe UI,sans-serif" font-size="26" font-weight="600">${label}</text>
  <text x="400" y="330" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="system-ui,Segoe UI,sans-serif" font-size="14">демо</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Демо без внешних CDN: картинки встроены (SVG), всегда отображаются офлайн.
export const seedCars: CarCardProps[] = [
  {
    title: "Toyota Prius",
    brand: "Toyota",
    model: "Prius",
    year: 2018,
    mileageKm: 82000,
    priceWon: 1350000,
    imageUrl: demoCover("Toyota Prius", "#2563eb"),
    sourceUrl: "https://www.encar.com/",
  },
  {
    title: "Hyundai Avante",
    brand: "Hyundai",
    model: "Avante",
    year: 2017,
    mileageKm: 101000,
    priceWon: 920000,
    imageUrl: demoCover("Hyundai Avante", "#059669"),
    sourceUrl: "https://www.encar.com/",
  },
  {
    title: "Kia Morning",
    brand: "Kia",
    model: "Morning",
    year: 2020,
    mileageKm: 54000,
    priceWon: 1550000,
    imageUrl: demoCover("Kia Morning", "#d97706"),
    sourceUrl: "https://www.encar.com/",
  },
  {
    title: "Audi Q5",
    brand: "Audi",
    model: "Q5",
    year: 2016,
    mileageKm: 97000,
    priceWon: 2150000,
    imageUrl: demoCover("Audi Q5", "#7c3aed"),
    sourceUrl: "https://www.encar.com/",
  },
];
