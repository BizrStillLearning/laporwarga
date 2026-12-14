export const KATEGORI_LAINNYA = "Lainnya";

/** Urut abjad (locale id), dengan "Lainnya" selalu di urutan paling bawah. */
export function urutkanKategori<T extends { nama: string }>(list: T[]): T[] {
  return list.toSorted((a, b) => {
    const la = a.nama === KATEGORI_LAINNYA;
    const lb = b.nama === KATEGORI_LAINNYA;
    if (la !== lb) return la ? 1 : -1;
    return a.nama.localeCompare(b.nama, "id");
  });
}
