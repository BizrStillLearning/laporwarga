"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { registerSchema, toFieldErrors, type FieldErrors } from "@/lib/validation/auth";

export function RegisterForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const input = { nama: form.get("nama"), email: form.get("email"), password: form.get("password") };

    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      setFields(toFieldErrors(parsed.error));
      return;
    }
    setFields({});
    setPending(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFields(data.fields ?? {});
        setError(data.error ?? "Pendaftaran belum berhasil. Coba lagi.");
        setPending(false);
        return;
      }
      router.replace(data.redirectTo ?? "/");
      router.refresh();
    } catch {
      setError("Koneksi terputus. Periksa jaringan lalu coba lagi.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-btn bg-danger-soft p-3 text-sm text-danger-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {error}
        </div>
      )}
      <FormField label="Nama lengkap" name="nama" autoComplete="name" maxLength={60} required error={fields.nama} />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={fields.email}
      />
      <FormField
        label="Kata sandi"
        name="password"
        type="password"
        autoComplete="new-password"
        maxLength={72}
        required
        hint="Minimal 8 karakter."
        error={fields.password}
      />
      <Button type="submit" size="lg" fullWidth loading={pending} loadingText="Mendaftarkan…">
        Buat Akun
      </Button>
    </form>
  );
}
