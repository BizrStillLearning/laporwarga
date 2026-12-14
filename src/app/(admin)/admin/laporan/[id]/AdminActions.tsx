"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Prioritas } from "@prisma/client";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormField } from "@/components/ui/FormField";
import { useToast } from "@/components/ui/Toast";
import { toFieldErrors, type FieldErrors } from "@/lib/validation/auth";
import { tolakSchema, verifikasiSchema } from "@/lib/validation/status";

const PRIORITAS: { value: Prioritas; label: string; sla: string }[] = [
  { value: "tinggi", label: "Tinggi", sla: "3 hari" },
  { value: "sedang", label: "Sedang", sla: "7 hari" },
  { value: "rendah", label: "Rendah", sla: "14 hari" },
];

type Props = {
  laporanId: number;
  tiket: string;
  instansi: { id: number; nama: string }[];
  defaultInstansiId: number;
};

export function AdminActions({ laporanId, tiket, instansi, defaultInstansiId }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [instansiId, setInstansiId] = useState(String(defaultInstansiId));
  const [prioritas, setPrioritas] = useState<Prioritas | "">("");
  const [alasan, setAlasan] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dialog, setDialog] = useState<"verifikasi" | "tolak" | null>(null);
  const [pending, setPending] = useState(false);

  function bukaDialog(jenis: "verifikasi" | "tolak") {
    const r =
      jenis === "verifikasi"
        ? verifikasiSchema.safeParse({ instansiId, prioritas: prioritas || undefined })
        : tolakSchema.safeParse({ alasan });
    setErrors(r.success ? {} : toFieldErrors(r.error));
    if (r.success) setDialog(jenis);
  }

  async function kirim() {
    if (!dialog) return;
    setPending(true);
    const body = dialog === "verifikasi" ? { instansiId: Number(instansiId), prioritas } : { alasan };
    try {
      const res = await fetch(`/api/admin/laporan/${laporanId}/${dialog}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.fields ?? {});
        toast.error(data.error ?? "Perubahan belum tersimpan.");
        return;
      }
      toast.success(dialog === "verifikasi" ? `${tiket} diverifikasi.` : `${tiket} ditolak.`);
      setDialog(null);
      router.refresh();
    } catch {
      toast.error("Koneksi terputus. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  const namaInstansi = instansi.find((i) => String(i.id) === instansiId)?.nama;
  const pilihanPrioritas = PRIORITAS.find((p) => p.value === prioritas);

  return (
    <>
      <Card title="Verifikasi" description="Teruskan ke instansi penangan dan tetapkan prioritas.">
        <div className="space-y-4">
          <div>
            <label htmlFor="instansi" className="mb-1.5 block text-sm font-medium text-ink">
              Instansi tujuan
            </label>
            <select
              id="instansi"
              value={instansiId}
              onChange={(e) => setInstansiId(e.target.value)}
              aria-invalid={errors.instansiId ? true : undefined}
              className="block min-h-[44px] w-full rounded-btn border border-line bg-surface px-3 text-base text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {instansi.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nama}
                  {i.id === defaultInstansiId ? " (default kategori)" : ""}
                </option>
              ))}
            </select>
            {errors.instansiId && <p className="mt-1.5 text-sm text-danger-ink">{errors.instansiId}</p>}
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink">Prioritas</legend>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITAS.map((p) => (
                <label
                  key={p.value}
                  className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center rounded-btn border px-2 text-center focus-within:ring-2 focus-within:ring-primary ${
                    prioritas === p.value ? "border-primary bg-primary-soft text-primary" : "border-line text-ink hover:border-line-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="prioritas"
                    value={p.value}
                    checked={prioritas === p.value}
                    onChange={() => setPrioritas(p.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{p.label}</span>
                  <span className="text-xs tabular-nums text-ink-muted">SLA {p.sla}</span>
                </label>
              ))}
            </div>
            {errors.prioritas && <p className="mt-1.5 text-sm text-danger-ink">{errors.prioritas}</p>}
          </fieldset>

          <Button fullWidth onClick={() => bukaDialog("verifikasi")}>
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Verifikasi
          </Button>
        </div>
      </Card>

      <Card title="Tolak laporan" description="Alasan akan terlihat oleh pelapor dan publik.">
        <div className="space-y-4">
          <FormField
            as="textarea"
            label="Alasan penolakan"
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            maxLength={500}
            hint="Minimal 10 karakter. Tulis dengan sopan dan spesifik."
            error={errors.alasan}
          />
          <Button variant="danger" fullWidth onClick={() => bukaDialog("tolak")}>
            <XCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Tolak Laporan
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={dialog === "verifikasi"}
        title={`Verifikasi ${tiket}?`}
        description={
          <>
            Laporan diteruskan ke <strong className="text-ink">{namaInstansi}</strong> dengan prioritas{" "}
            <strong className="text-ink">{pilihanPrioritas?.label}</strong>. Tenggat penanganan dihitung{" "}
            <span className="tabular-nums">{pilihanPrioritas?.sla}</span> sejak sekarang. Keputusan ini tidak dapat dibatalkan.
          </>
        }
        confirmLabel="Ya, verifikasi"
        loading={pending}
        onConfirm={kirim}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "tolak"}
        tone="danger"
        title={`Tolak ${tiket}?`}
        description="Laporan berstatus Ditolak bersifat final dan tidak dapat dilanjutkan. Alasan akan tercatat di riwayat."
        confirmLabel="Ya, tolak laporan"
        loading={pending}
        onConfirm={kirim}
        onCancel={() => setDialog(null)}
      />
    </>
  );
}
