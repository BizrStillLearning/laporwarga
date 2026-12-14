"use client";

import "leaflet/dist/leaflet.css";
import { Circle, MapContainer, TileLayer } from "react-leaflet";

/** Area perkiraan ±110 m di sekitar koordinat yang sudah dibulatkan; tidak ada pin presisi. */
export default function AreaMapInner({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer center={{ lat, lng }} zoom={16} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle center={{ lat, lng }} radius={110} pathOptions={{ color: "#0B4F8A", weight: 2, fillColor: "#14A3C7", fillOpacity: 0.2 }} />
    </MapContainer>
  );
}
