"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Crosshair, EyeOff, MapPin, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { useToast } from "@/components/ui/Toast";
import { MapPickerLazy, type LatLng } from "@/components/features/MapPickerLazy";
import { PhotoUploader, type Photo } from "@/components/features/PhotoUploader";
import { SimilarReports } from "@/components/features/SimilarReports";
import { toFieldErrors, type FieldErrors } from "@/lib/validation/auth";
import { detailSchema, lokasiSchema } from "@/lib/validation/laporan";

type Kategori = { id: number; nama: string };
type Step = 1 | 2 | 3;

const STEPS = ["Kategori & Lokasi", "Detail & Foto", "Tinjau & Kirim"] as const;
const FIELD_STEP: Record<string, Step> = {
  kategoriId: 1, lat: 1, lng: 1, alamat: 1,
  judul: 2, deskripsi: 2, foto: 2,
  isAnonim: 3, setuju: 3,
};

export function LaporWizard({ kategori, namaPelapor }: { kategori: Kategori[]; namaPelapor: string }) {
  const router = useRouter();
  const toast = useToast();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [kategoriId, setKategoriId] = useState<number | null>(null);
  const [lokasi, setLokasi] = useState<LatLng | null>(null);
  const [alamat, setAlamat] = useState("");
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isAnonim, setIsAnonim] = useState<"true" | "false" | null>(null);
  const [setuju, setSetuju] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [gps, setGps] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const [submitting, setSubmitting] = useState(false);

  // Object URL pratinjau dibebaskan saat wizard ditinggalkan.
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function goTo(next: Step) {
    setStep(next);
    setFormError(null);
    // Fokus ke judul langkah agar pembaca layar mengumumkan perpindahan.
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  function validateStep(s: Step): FieldErrors {
    if (s === 1) {
      const r = lokasiSchema.safeParse({ kategoriId: kategoriId ?? undefined, lat: lokasi?.lat, lng: lokasi?.lng, alamat });
      return r.success ? {} : toFieldErrors(r.error);
    }
    if (s === 2) {
      const r = detailSchema.safeParse({ judul, deskripsi });
      const e = r.success ? {} : toFieldErrors(r.error);
      if (photos.length === 0) e.foto = "Lampirkan minimal 1 foto.";
      return e;
    }
    const e: FieldErrors = {};
    if (!isAnonim) e.isAnonim = "Pilih cara namamu ditampilkan.";
    if (!setuju) e.setuju = "Centang pernyataan ini untuk mengirim laporan.";
    return e;
  }

  function next() {
    const e = validateStep(step);
    setErrors(e);
    if (Object.keys(e).length === 0) goTo((step + 1) as Step);
  }

  function ambilLokasiPerangkat() {
    if (!("geolocation" in navigator)) {
      setGps({ busy: false, error: "Perangkat ini tidak mendukung lokasi. Pilih titik langsung di peta." });
      return;
    }
    setGps({ busy: true, error: null });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLokasi({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGps({ busy: false, error: null });
      },
      (err) =>
        setGps({
          busy: false,
          error:
            err.code === err.PERMISSION_DENIED
              ? "Izin lokasi ditolak. Pilih titik langsung di peta, atau izinkan lokasi di pengaturan browser."
              : "Lokasi belum terdeteksi. Pilih titik langsung di peta.",
        }),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function submit() {
    const e = validateStep(3);
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    setFormError(null);
    const fd = new FormData();
    fd.set("kategoriId", String(kategoriId));
    fd.set("lat", String(lokasi?.lat));
    fd.set("lng", String(lokasi?.lng));
    fd.set("alamat", alamat);
    fd.set("judul", judul);
    fd.set("deskripsi", deskripsi);
    fd.set("isAnonim", String(isAnonim));
    photos.forEach((p) => fd.append("foto", p.file));

    try {
      const res = await fetch("/api/laporan", { method: "POST", body: fd });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fields: FieldErrors = body.fields ?? {};
        setErrors(fields);
        setFormError(body.error ?? "Laporan belum terkirim. Coba lagi.");
        // Bawa pengguna ke langkah dengan field yang salah; isian tetap utuh.
        const firstStep = Object.keys(fields).map((k) => FIELD_STEP[k]).filter(Boolean).sort()[0];
        if (firstStep && firstStep !== 3) goTo(firstStep);
        setSubmitting(false);
        return;
      }
      toast.success("Laporan terkirim.");
      router.push(`/laporan/${encodeURIComponent(body.tiket)}/konfirmasi`);
    } catch {
      setFormError("Koneksi terputus. Isianmu masih tersimpan, coba kirim lagi.");
      setSubmitting(false);
    }
  }

  const kategoriNama = kategori.find((k) => k.id === kategoriId)?.nama;

  return (
    <div className="mt-6">
      <Stepper step={step} />

      <h2 ref={headingRef} tabIndex={-1} className="mt-6 scroll-mt-24 text-lg outline-none">
        <span className="sr-only">Langkah {step} dari 3: </span>
        {STEPS[step - 1]}
      </h2>

      {formError && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-btn bg-danger-soft p-3 text-sm text-danger-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {formError}
        </div>
      )}

      {step === 1 && (
        <div className="mt-4 space-y-6">
          <fieldset>
            <legend className="text-sm font-medium text-ink">Kategori masalah</legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {kategori.map((k) => {
                const checked = kategoriId === k.id;
                return (
                  <label
                    key={k.id}
                    className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-btn border bg-surface px-3 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-primary ${
                      checked ? "border-primary bg-primary-soft text-primary" : "border-line text-ink hover:border-line-strong"
                    }`}
                  >
                    <input
                      type="radio"
                      name="kategori"
                      value={k.id}
                      checked={checked}
                      onChange={() => setKategoriId(k.id)}
                      className="h-4 w-4 accent-primary"
                    />
                    {k.nama}
                  </label>
                );
              })}
            </div>
            {errors.kategoriId && <FieldError>{errors.kategoriId}</FieldError>}
          </fieldset>

          <div>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-ink">Titik lokasi</p>
                <p className="text-xs text-ink-muted">Ketuk peta untuk menaruh pin, geser pin untuk merapikan.</p>
              </div>
              <Button variant="secondary" size="md" onClick={ambilLokasiPerangkat} loading={gps.busy} loadingText="Mencari lokasi…">
                <Crosshair className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Gunakan lokasi saya
              </Button>
            </div>
            <div
              className={`relative mt-2 h-[280px] overflow-hidden rounded-card border md:h-[360px] ${
                errors.lat || errors.lng ? "border-danger" : "border-line"
              }`}
            >
              <MapPickerLazy value={lokasi} onChange={setLokasi} />
            </div>
            {lokasi && (
              <p className="mt-2 flex items-center gap-1.5 text-xs tabular-nums text-ink-muted">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                {lokasi.lat.toFixed(5)}, {lokasi.lng.toFixed(5)}
              </p>
            )}
            {gps.error && <FieldError>{gps.error}</FieldError>}
            {(errors.lat || errors.lng) && <FieldError>{errors.lat ?? errors.lng}</FieldError>}
          </div>

          <FormField
            label="Alamat atau patokan"
            optional
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            maxLength={200}
            hint="Misalnya: depan minimarket, dekat gang masjid."
            error={errors.alamat}
          />

          {kategoriId && lokasi && <SimilarReports kategoriId={kategoriId} lat={lokasi.lat} lng={lokasi.lng} />}
        </div>
      )}

      {step === 2 && (
        <div className="mt-4 space-y-5">
          <FormField
            label="Judul laporan"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            maxLength={100}
            hint={`${judul.trim().length}/100 karakter, minimal 10.`}
            error={errors.judul}
          />
          <FormField
            as="textarea"
            label="Deskripsi"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            maxLength={1000}
            hint={`${deskripsi.trim().length}/1.000 karakter, minimal 20. Jelaskan kondisi dan dampaknya.`}
            error={errors.deskripsi}
          />
          <PhotoUploader photos={photos} onChange={setPhotos} error={errors.foto} />
        </div>
      )}

      {step === 3 && (
        <div className="mt-4 space-y-5">
          <Card flush>
            <dl className="divide-y divide-line text-sm">
              <SummaryRow label="Kategori" onEdit={() => goTo(1)}>{kategoriNama}</SummaryRow>
              <SummaryRow label="Lokasi" onEdit={() => goTo(1)}>
                <span className="tabular-nums">
                  {lokasi?.lat.toFixed(5)}, {lokasi?.lng.toFixed(5)}
                </span>
                {alamat && <span className="block text-ink-muted">{alamat}</span>}
              </SummaryRow>
              <SummaryRow label="Judul" onEdit={() => goTo(2)}>{judul}</SummaryRow>
              <SummaryRow label="Deskripsi" onEdit={() => goTo(2)}>
                <span className="whitespace-pre-line">{deskripsi}</span>
              </SummaryRow>
              <SummaryRow label="Foto" onEdit={() => goTo(2)}>
                <span className="mt-1 flex gap-2">
                  {photos.map((p, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- pratinjau blob lokal
                    <img key={p.id} src={p.url} alt={`Foto ${i + 1}`} className="h-16 w-16 rounded-btn border border-line object-cover" />
                  ))}
                </span>
              </SummaryRow>
            </dl>
          </Card>

          <fieldset>
            <legend className="text-sm font-medium text-ink">Tampilan namamu di halaman publik</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <PrivacyOption
                checked={isAnonim === "false"}
                onSelect={() => setIsAnonim("false")}
                icon={<UserRound className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="Tampilkan nama"
                desc={`Publik melihat "${namaPelapor}".`}
              />
              <PrivacyOption
                checked={isAnonim === "true"}
                onSelect={() => setIsAnonim("true")}
                icon={<EyeOff className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="Samarkan"
                desc='Publik melihat "Warga Anonim". Admin tetap dapat melihat identitasmu untuk moderasi.'
              />
            </div>
            {errors.isAnonim && <FieldError>{errors.isAnonim}</FieldError>}
          </fieldset>

          <div>
            <label className="flex cursor-pointer items-start gap-3 rounded-btn border border-line bg-surface p-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={setuju}
                onChange={(e) => setSetuju(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                aria-invalid={errors.setuju ? true : undefined}
              />
              <span>
                Laporan ini sesuai kondisi sebenarnya, tidak berisi SARA, ujaran kebencian, data pribadi orang lain,
                atau foto wajah yang dapat dikenali.
              </span>
            </label>
            {errors.setuju && <FieldError>{errors.setuju}</FieldError>}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-between">
        {step > 1 ? (
          <Button variant="secondary" size="lg" onClick={() => goTo((step - 1) as Step)} disabled={submitting} className="w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Kembali
          </Button>
        ) : (
          <span className="hidden sm:block" />
        )}
        {step < 3 ? (
          <Button size="lg" onClick={next} className="w-full sm:w-auto">
            Lanjut
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </Button>
        ) : (
          <Button size="lg" onClick={submit} loading={submitting} loadingText="Mengirim…" className="w-full sm:w-auto">
            Kirim Laporan
          </Button>
        )}
      </div>
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Progres laporan">
      {STEPS.map((label, i) => {
        const n = (i + 1) as Step;
        const done = n < step;
        const active = n === step;
        return (
          <li key={label} aria-current={active ? "step" : undefined} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                done ? "bg-primary text-white" : active ? "border-2 border-primary bg-primary-soft text-primary" : "border border-line bg-surface text-ink-muted"
              }`}
            >
              {done ? <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden /> : n}
              {done && <span className="sr-only">Selesai: </span>}
            </span>
            <span className={`hidden text-sm sm:block ${active ? "font-medium text-ink" : "text-ink-muted"}`}>{label}</span>
            {n < 3 && <span className={`h-px flex-1 ${done ? "bg-primary" : "bg-line"}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({ label, onEdit, children }: { label: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 md:px-6">
      <dt className="w-24 shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 flex-1 break-words text-ink">{children}</dd>
      <button
        type="button"
        onClick={onEdit}
        className="-my-2 min-h-[44px] shrink-0 rounded-btn px-2 text-sm font-medium text-primary hover:bg-primary-soft"
        aria-label={`Ubah ${label.toLowerCase()}`}
      >
        Ubah
      </button>
    </div>
  );
}

function PrivacyOption(props: { checked: boolean; onSelect: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-btn border bg-surface p-3 focus-within:ring-2 focus-within:ring-primary ${
        props.checked ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong"
      }`}
    >
      <input type="radio" name="privasi" checked={props.checked} onChange={props.onSelect} className="mt-1 h-4 w-4 accent-primary" />
      <span className="mt-0.5 text-primary">{props.icon}</span>
      <span>
        <span className="block text-sm font-medium text-ink">{props.title}</span>
        <span className="block text-xs text-ink-muted">{props.desc}</span>
      </span>
    </label>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-danger-ink">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
      {children}
    </p>
  );
}
