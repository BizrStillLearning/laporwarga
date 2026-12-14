import { randomInt } from "node:crypto";

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Tanggal kalender WIB (UTC+7, tanpa DST) sebagai "YYYYMMDD". */
export function tanggalWib(now = new Date()): string {
  return new Date(now.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10).replaceAll("-", "");
}

/** Awal hari ini menurut WIB, dalam UTC. Dipakai untuk batas laporan harian. */
export function awalHariWib(now = new Date()): Date {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS);
  wib.setUTCHours(0, 0, 0, 0);
  return new Date(wib.getTime() - WIB_OFFSET_MS);
}

/** `LW-YYYYMMDD-XXXX`. Keunikan dijamin unique constraint + retry di report.service. */
export function generateTiket(now = new Date()): string {
  return `LW-${tanggalWib(now)}-${String(randomInt(0, 10_000)).padStart(4, "0")}`;
}

export const TIKET_PATTERN = /^LW-\d{8}-\d{4}$/;
