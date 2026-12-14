import type { StatusLaporan } from "@prisma/client";

// Sama dengan token status-*-dot di tailwind.config.ts; Leaflet butuh hex mentah, bukan kelas.
export const STATUS_HEX: Record<StatusLaporan, string> = {
  diterima: "#64748B",
  diverifikasi: "#2F6FDE",
  diproses: "#C77D0A",
  selesai: "#1B8A5A",
  ditolak: "#C23B3B",
};
