import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ImageOff, ThumbsUp } from "lucide-react";
import { getSession } from "@/lib/auth";
import { TIKET_PATTERN } from "@/lib/tiket";
import { formatTanggalJam } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PhotoGrid } from "@/components/features/PhotoGrid";
import { StatusHistory } from "@/components/features/StatusHistory";
import { AreaMap } from "@/components/features/maps/PublicMaps";
import { getDukungInfo, getLaporanPublik } from "@/services/public.service";
import { DukungButton } from "./DukungButton";

type Props = { params: Promise<{ tiket: string }> };

async function load(params: Props["params"]) {
  const tiket = (await params).tiket.toUpperCase();
  return TIKET_PATTERN.test(tiket) ? getLaporanPublik(tiket) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await load(params);
  return { title: l ? `${l.tiket} · ${l.judul}` : "Tiket tidak ditemukan" };
}

export default async function LaporanPublikPage({ params }: Props) {
  const l = await load(params);
  if (!l) notFound();
  const dukung = await getDukungInfo(l.tiket, await getSession());
  const selesai = l.status === "selesai" && l.fotoBukti.length > 0;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold tabular-nums text-ink-muted">{l.tiket}</p>
          <h1 className="mt-0.5 break-words text-xl md:text-2xl">{l.judul}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={l.status} />
          {l.prioritas && <PriorityBadge prioritas={l.prioritas} />}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-3 text-sm">
              <dt className="text-ink-muted">Kategori</dt>
              <dd className="text-ink">{l.kategori}</dd>
              <dt className="text-ink-muted">Pelapor</dt>
              <dd className="break-words text-ink">{l.namaPelapor}</dd>
              <dt className="text-ink-muted">Dilaporkan</dt>
              <dd className="tabular-nums text-ink">{formatTanggalJam(l.createdAt)} WIB</dd>
              {l.instansi && (
                <>
                  <dt className="text-ink-muted">Ditangani</dt>
                  <dd className="text-ink">{l.instansi}</dd>
                </>
              )}
            </dl>
            <p className="mt-4 whitespace-pre-line break-words border-t border-line pt-4 text-sm text-ink">{l.deskripsi}</p>
            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-center gap-1.5 text-sm text-ink">
                <ThumbsUp className="h-4 w-4 text-ink-muted" strokeWidth={1.75} aria-hidden />
                <span className="font-semibold tabular-nums">{l.jumlahDukungan}</span> warga mendukung laporan ini
              </p>
              <DukungButton info={dukung} tiket={l.tiket} />
            </div>
          </Card>

          <Card title={selesai ? "Sebelum dan sesudah" : "Foto laporan"}>
            {selesai ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <figure>
                  <figcaption className="mb-2 text-sm font-medium text-ink-muted">Sebelum</figcaption>
                  <FotoAtauKosong urls={l.fotoAwal} alt="Foto sebelum" />
                </figure>
                <figure>
                  <figcaption className="mb-2 text-sm font-medium text-status-selesai-fg">Sesudah</figcaption>
                  <PhotoGrid urls={l.fotoBukti} alt="Foto bukti penyelesaian" />
                </figure>
              </div>
            ) : (
              <FotoAtauKosong urls={l.fotoAwal} alt="Foto laporan" />
            )}
          </Card>

          <Card title="Area lokasi" description="Ditampilkan sebagai area perkiraan untuk melindungi privasi.">
            <AreaMap lat={l.lat} lng={l.lng} />
          </Card>
        </div>

        <Card title="Riwayat status" className="h-fit">
          <StatusHistory
            items={l.linimasa.map((x) => ({ id: x.id, statusKe: x.status, catatan: x.catatan, createdAt: x.waktu, aktor: x.aktor }))}
          />
        </Card>
      </div>
    </div>
  );
}

function FotoAtauKosong({ urls, alt }: { urls: string[]; alt: string }) {
  if (urls.length) return <PhotoGrid urls={urls} alt={alt} />;
  return (
    <p className="flex items-center gap-2 rounded-btn bg-surface-subtle p-4 text-sm text-ink-muted">
      <ImageOff className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
      Foto tidak tersedia untuk laporan ini.
    </p>
  );
}
