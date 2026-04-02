-- CreateTable
CREATE TABLE "CarListing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "encarCarId" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER,
    "mileageKm" INTEGER,
    "priceWon" INTEGER,
    "title" TEXT NOT NULL,
    "imageUrl" TEXT,
    "sourceUrl" TEXT NOT NULL,
    "scrapedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SyncState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "lastSyncAt" DATETIME
);

-- CreateIndex
CREATE UNIQUE INDEX "CarListing_encarCarId_key" ON "CarListing"("encarCarId");
