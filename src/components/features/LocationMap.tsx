"use client";

import { MapPickerLazy } from "./MapPickerLazy";

/** Peta hanya-baca satu titik. Hanya untuk halaman internal: publik wajib koordinat dibulatkan. */
export function LocationMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <div className="h-[220px] overflow-hidden rounded-card border border-line md:h-[260px]">
      <MapPickerLazy value={{ lat, lng }} />
    </div>
  );
}
