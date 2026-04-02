import { prisma } from "@/lib/prisma";

export async function getLatestCars(limit: number) {
  return prisma.carListing.findMany({
    orderBy: { scrapedAt: "desc" },
    take: limit,
    select: {
      id: true,
      encarCarId: true,
      title: true,
      brand: true,
      model: true,
      year: true,
      mileageKm: true,
      priceWon: true,
      imageUrl: true,
      sourceUrl: true,
      scrapedAt: true,
    },
  });
}

