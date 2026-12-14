"use client";

// Hanya boleh dimuat lewat MapPickerLazy (dynamic, ssr:false): Leaflet butuh `window`.
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

export type LatLng = { lat: number; lng: number };

// Titik awal netral saat pengguna belum memilih lokasi (Jakarta).
const DEFAULT_CENTER: LatLng = { lat: -6.2, lng: 106.816 };

// divIcon menghindari masalah path gambar marker bawaan Leaflet di bundler.
const pin = L.divIcon({
  className: "",
  html: '<span class="block h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-primary shadow-[0_1px_4px_rgba(15,27,45,0.4)]"></span>',
  iconSize: [0, 0],
});

function ClickHandler({ onChange }: { onChange: (v: LatLng) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function FollowValue({ value }: { value: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView(value, Math.max(map.getZoom(), 17), { animate: true });
  }, [map, value]);
  return null;
}

export default function MapPicker({
  value,
  onChange,
}: {
  value: LatLng | null;
  /** Tanpa onChange, peta hanya-baca (tidak bisa klik/geser pin). */
  onChange?: (v: LatLng) => void;
}) {
  return (
    <MapContainer
      center={value ?? DEFAULT_CENTER}
      zoom={value ? 17 : 12}
      scrollWheelZoom={false}
      className="h-full w-full"
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {onChange && <ClickHandler onChange={onChange} />}
      <FollowValue value={value} />
      {value && (
        <Marker
          position={value}
          icon={pin}
          draggable={!!onChange}
          eventHandlers={{
            dragend: (e) => {
              const p = (e.target as L.Marker).getLatLng();
              onChange?.({ lat: p.lat, lng: p.lng });
            },
          }}
        />
      )}
    </MapContainer>
  );
}
