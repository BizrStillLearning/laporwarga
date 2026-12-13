-- CreateEnum
CREATE TYPE "Peran" AS ENUM ('warga', 'petugas', 'admin');

-- CreateEnum
CREATE TYPE "StatusLaporan" AS ENUM ('diterima', 'diverifikasi', 'diproses', 'selesai', 'ditolak');

-- CreateEnum
CREATE TYPE "Prioritas" AS ENUM ('rendah', 'sedang', 'tinggi');

-- CreateEnum
CREATE TYPE "JenisMedia" AS ENUM ('awal', 'bukti');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(60) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "peran" "Peran" NOT NULL DEFAULT 'warga',
    "instansi_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instansi" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(120) NOT NULL,
    "wilayah" VARCHAR(120) NOT NULL,

    CONSTRAINT "instansi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kategori" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(60) NOT NULL,
    "instansi_id" INTEGER NOT NULL,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laporan" (
    "id" SERIAL NOT NULL,
    "tiket" VARCHAR(32) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "kategori_id" INTEGER NOT NULL,
    "instansi_id" INTEGER,
    "judul" VARCHAR(100) NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "lat" DECIMAL(10,7) NOT NULL,
    "lng" DECIMAL(10,7) NOT NULL,
    "alamat" VARCHAR(200),
    "status" "StatusLaporan" NOT NULL DEFAULT 'diterima',
    "prioritas" "Prioritas",
    "is_anonim" BOOLEAN NOT NULL DEFAULT false,
    "verified_at" TIMESTAMP(3),
    "sla_tenggat" TIMESTAMP(3),
    "selesai_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "laporan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laporan_media" (
    "id" SERIAL NOT NULL,
    "laporan_id" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "jenis" "JenisMedia" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "laporan_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "status_log" (
    "id" SERIAL NOT NULL,
    "laporan_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status_dari" "StatusLaporan",
    "status_ke" "StatusLaporan" NOT NULL,
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "status_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dukungan" (
    "id" SERIAL NOT NULL,
    "laporan_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dukungan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_instansi_id_idx" ON "users"("instansi_id");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_nama_key" ON "kategori"("nama");

-- CreateIndex
CREATE INDEX "kategori_instansi_id_idx" ON "kategori"("instansi_id");

-- CreateIndex
CREATE UNIQUE INDEX "laporan_tiket_key" ON "laporan"("tiket");

-- CreateIndex
CREATE INDEX "laporan_status_idx" ON "laporan"("status");

-- CreateIndex
CREATE INDEX "laporan_kategori_id_idx" ON "laporan"("kategori_id");

-- CreateIndex
CREATE INDEX "laporan_sla_tenggat_idx" ON "laporan"("sla_tenggat");

-- CreateIndex
CREATE INDEX "laporan_lat_lng_idx" ON "laporan"("lat", "lng");

-- CreateIndex
CREATE INDEX "laporan_user_id_idx" ON "laporan"("user_id");

-- CreateIndex
CREATE INDEX "laporan_instansi_id_idx" ON "laporan"("instansi_id");

-- CreateIndex
CREATE INDEX "laporan_media_laporan_id_idx" ON "laporan_media"("laporan_id");

-- CreateIndex
CREATE INDEX "status_log_laporan_id_created_at_idx" ON "status_log"("laporan_id", "created_at");

-- CreateIndex
CREATE INDEX "dukungan_user_id_idx" ON "dukungan"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "dukungan_laporan_id_user_id_key" ON "dukungan"("laporan_id", "user_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_instansi_id_fkey" FOREIGN KEY ("instansi_id") REFERENCES "instansi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kategori" ADD CONSTRAINT "kategori_instansi_id_fkey" FOREIGN KEY ("instansi_id") REFERENCES "instansi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan" ADD CONSTRAINT "laporan_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan" ADD CONSTRAINT "laporan_kategori_id_fkey" FOREIGN KEY ("kategori_id") REFERENCES "kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan" ADD CONSTRAINT "laporan_instansi_id_fkey" FOREIGN KEY ("instansi_id") REFERENCES "instansi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan_media" ADD CONSTRAINT "laporan_media_laporan_id_fkey" FOREIGN KEY ("laporan_id") REFERENCES "laporan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "status_log" ADD CONSTRAINT "status_log_laporan_id_fkey" FOREIGN KEY ("laporan_id") REFERENCES "laporan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "status_log" ADD CONSTRAINT "status_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dukungan" ADD CONSTRAINT "dukungan_laporan_id_fkey" FOREIGN KEY ("laporan_id") REFERENCES "laporan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dukungan" ADD CONSTRAINT "dukungan_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
