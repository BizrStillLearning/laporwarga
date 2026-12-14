"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormField } from "@/components/ui/FormField";
import { useToast } from "@/components/ui/Toast";
import { PhotoUploader, type Photo } from "@/components/features/PhotoUploader";
import { toFieldErrors, type FieldErrors } from "@/lib/validation/auth";
import { catatanSchema } from "@/lib/validation/status";

type Props = { laporanId: number; tiket: string; status: "diverifikasi" | "diproses" };

export function PetugasActions({ laporanId, tiket, status }: Props) {
  const router = useRouter();
  const toast = useToast();
  const selesai = status === "diproses"; // aksi berikutnya yang sah
  const [catatan, setCatatan] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function bukaDialog() {
    const r = catatanSchema.safeParse({ catatan });
    const e = r.success ? {} : toFieldErrors(r.error);
    if (selesai && photos.length === 0) e.foto = "Lampirkan minimal 1 foto bukti.";
    setErrors(e);
    if (Object.keys(e).length === 0) setOpen(true);
  }

  async function kirim() {
    setPending(true);
    try {
      let res: Response;
      if (selesai) {
        const fd = new FormData();
        fd.set("catatan", catatan);
        photos.forEach((p) => fd.append("foto", p.file));
        res = await fetch(`/api/petugas/laporan/${laporanId}/selesai`, { method: "POST", body: fd });
      } else {
        res = await fetch(`/api/petugas/laporan/${laporanId}/proses`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ catatan }),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.fields ?? {});
        toast.error(data.error ?? "Perubahan belum tersimpan.");
        setOpen(false);
        return;
      }
      toast.success(selesai ? `${tiket} ditandai Selesai.` : `${tiket} mulai diproses.`);
      setOpen(false);
      setCatatan("");
      router.refresh();
    } catch {
      toast.error("Koneksi terputus. Isian masih tersimpan, coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Card
        title={selesai ? "Selesaikan laporan" : "Mulai penanganan"}
        description={
          selesai
            ? "Catatan dan foto bukti akan tampil di halaman publik."
            : "Ubah status ke Diproses dan catat tindakan awal."
        }
      >
        <div className="space-y-4">
          <FormField
            as="textarea"
            label={selesai ? "Catatan penyelesaian" : "Catatan tindakan"}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            maxLength={1000}
            hint={
              selesai
                ? "Minimal 10 karakter. Contoh: lubang ditambal aspal, area sudah dibersihkan."
                : "Minimal 10 karakter. Contoh: tim dijadwalkan ke lokasi besok pagi."
            }
            error={errors.catatan}
          />
          {selesai && (
            <PhotoUploader label="Foto bukti penyelesaian" photos={photos} onChange={setPhotos} error={errors.foto} />
          )}
          <Button fullWidth onClick={bukaDialog}>
            {selesai ? (
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            ) : (
              <Wrench className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            )}
            {selesai ? "Tandai Selesai" : "Mulai Proses"}
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={open}
        title={selesai ? `Tandai ${tiket} selesai?` : `Proses ${tiket}?`}
        description={
          selesai
            ? `Status menjadi Selesai beserta ${photos.length} foto bukti. Status akhir ini tidak dapat diubah lagi.`
            : "Status menjadi Diproses dan catatan masuk ke riwayat publik. Langkah ini tidak dapat dibatalkan."
        }
        confirmLabel={selesai ? "Ya, tandai selesai" : "Ya, mulai proses"}
        loading={pending}
        onConfirm={kirim}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
