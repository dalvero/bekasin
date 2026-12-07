-- CreateTable
CREATE TABLE "kecamatan_details" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kabupatenKota" TEXT,
    "deskripsi" TEXT,
    "sejarahSingkat" TEXT,
    "luasWilayah" DOUBLE PRECISION,
    "jumlahPenduduk" INTEGER,
    "jumlahKelurahan" INTEGER,
    "jumlahDesa" INTEGER,
    "potensiUtama" JSONB,
    "kantorAlamat" TEXT,
    "kantorTelepon" TEXT,
    "kantorEmail" TEXT,
    "websiteResmi" TEXT,
    "logoKecamatanUrl" TEXT,
    "bannerKecamatanUrl" TEXT,
    "galeriFotoUrls" JSONB,
    "totalTokoDiArea" INTEGER DEFAULT 0,
    "totalMitraDiArea" INTEGER DEFAULT 0,
    "kategoriProdukPopuler" JSONB,
    "layananMitraPopuler" JSONB,
    "ratingRataRataToko" DOUBLE PRECISION,
    "ratingRataRataMitra" DOUBLE PRECISION,
    "dataTambahan" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kecamatan_details_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kecamatan_details_nama_key" ON "kecamatan_details"("nama");

-- CreateIndex
CREATE INDEX "kecamatan_details_nama_idx" ON "kecamatan_details"("nama");
