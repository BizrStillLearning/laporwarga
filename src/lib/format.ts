const tanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const tanggalJam = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** "14 Des 2026" (WIB). */
export const formatTanggal = (d: Date | string) => tanggal.format(new Date(d));
/** "14 Des 2026, 09.30" (WIB). */
export const formatTanggalJam = (d: Date | string) => tanggalJam.format(new Date(d));

/** Durasi dari jam: "18 jam" atau "3,5 hari". */
export function formatDurasiJam(jam: number): string {
  return jam < 48 ? `${jam} jam` : `${(jam / 24).toLocaleString("id-ID", { maximumFractionDigits: 1 })} hari`;
}
