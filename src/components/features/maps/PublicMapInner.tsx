"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import Link from "next/link";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import type { TitikPublik } from "@/lib/serializers/public-laporan";
import { STATUS_LABEL } from "@/components/ui/StatusBadge";
import { STATUS_HEX } from "./status-hex";

function FitBounds({ points }: { points: TitikPublik[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [24, 24], maxZoom: 15 });
  }, [map, points]);
  return null;
}

export default function PublicMapInner({ points }: { points: TitikPublik[] }) {
  return (
    <MapContainer center={{ lat: -6.2, lng: 106.816 }} zoom={12} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={points} />
      {points.map((p) => (
        <CircleMarker
          key={p.tiket}
          center={{ lat: p.lat, lng: p.lng }}
          radius={7}
          pathOptions={{ color: "#FFFFFF", weight: 2, fillColor: STATUS_HEX[p.status], fillOpacity: 1 }}
        >
          <Popup>
            <span className="block text-xs font-semibold tabular-nums text-ink">{p.tiket}</span>
            <span className="mt-0.5 block text-sm text-ink">{p.judul}</span>
            <span className="mt-0.5 block text-xs text-ink-muted">
              {p.kategori} · {STATUS_LABEL[p.status]}
            </span>
            <Link href={`/laporan/${p.tiket}`} className="mt-1.5 inline-block text-sm font-medium text-primary">
              Lihat detail
            </Link>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
