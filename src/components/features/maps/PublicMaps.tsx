"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { MapPinOff } from "lucide-react";
import type { StatusLaporan } from "@prisma/client";
import type { TitikPublik } from "@/lib/serializers/public-laporan";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { STATUS_LABEL } from "@/components/ui/StatusBadge";
import { STATUS_HEX } from "./status-hex";

const mapLoading = () => <Skeleton className="h-full w-full rounded-none" />;
const AreaMapInner = dynamic(() => import("./AreaMapInner"), { ssr: false, loading: mapLoading });
const PublicMapInner = dynamic(() => import("./PublicMapInner"), { ssr: false, loading: mapLoading });

export function AreaMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <div className="h-[220px] overflow-hidden rounded-card border border-line md:h-[280px]">
      <AreaMapInner lat={lat} lng={lng} />
    </div>
  );
}

const FILTER_STATUS: StatusLaporan[] = ["diterima", "diverifikasi", "diproses", "selesai"];

/** Peta sebaran + filter ringkas status/kategori (di klien, data sudah disanitasi). */
export function PublicMapPanel({ points, kategori }: { points: TitikPublik[]; kategori: { id: number; nama: string }[] }) {
  const [status, setStatus] = useState<StatusLaporan | "">("");
  const [kategoriId, setKategoriId] = useState("");

  const shown = useMemo(
    () => points.filter((p) => (!status || p.status === status) && (!kategoriId || p.kategoriId === Number(kategoriId))),
    [points, status, kategoriId],
  );

  const selectCls =
    "min-h-[44px] w-full rounded-btn border border-line bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 sm:w-auto";

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="filter-status">Filter status</label>
        <select id="filter-status" value={status} onChange={(e) => setStatus(e.target.value as StatusLaporan | "")} className={selectCls}>
          <option value="">Semua status</option>
          {FILTER_STATUS.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="filter-kategori">Filter kategori</label>
        <select id="filter-kategori" value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} className={selectCls}>
          <option value="">Semua kategori</option>
          {kategori.map((k) => (
            <option key={k.id} value={k.id}>{k.nama}</option>
          ))}
        </select>
        <p className="text-sm text-ink-muted sm:ml-auto" aria-live="polite">
          <span className="tabular-nums">{shown.length}</span> titik
        </p>
      </div>

      <div className="relative mt-3 h-[320px] overflow-hidden rounded-card border border-line md:h-[420px]">
        {shown.length === 0 ? (
          <EmptyState icon={MapPinOff} title="Tidak ada titik" description="Belum ada laporan untuk filter ini." className="h-full justify-center" />
        ) : (
          <PublicMapInner points={shown} />
        )}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-label="Legenda warna status">
        {FILTER_STATUS.map((s) => (
          <li key={s} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_HEX[s] }} aria-hidden />
            {STATUS_LABEL[s]}
          </li>
        ))}
        <li>Titik dibulatkan ±110 m untuk privasi.</li>
      </ul>
    </div>
  );
}
