import { describe, expect, it } from "vitest";
import { urutkanKategori } from "@/lib/kategori";

describe("urutkanKategori", () => {
  it("menaruh Lainnya paling bawah dan sisanya urut abjad", () => {
    const hasil = urutkanKategori([
      { nama: "Sampah Menumpuk" },
      { nama: "Lainnya" },
      { nama: "Jalan Rusak" },
      { nama: "Drainase Tersumbat" },
    ]).map((k) => k.nama);
    expect(hasil).toEqual(["Drainase Tersumbat", "Jalan Rusak", "Sampah Menumpuk", "Lainnya"]);
  });
});
