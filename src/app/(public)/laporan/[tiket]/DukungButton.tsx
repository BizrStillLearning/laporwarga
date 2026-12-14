"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { DukungInfo } from "@/services/public.service";

export function DukungButton({ info, tiket }: { info: DukungInfo; tiket: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (!info.boleh) {
    if (info.alasan === "tamu") {
      return (
        <Link href="/masuk" className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline">
          Masuk untuk mendukung
        </Link>
      );
    }
    if (info.alasan === "sudah") return <Status>Kamu sudah mendukung</Status>;
    if (info.alasan === "milik-sendiri") return <span className="text-sm text-ink-muted">Ini laporanmu</span>;
    return null;
  }
  if (done) return <Status>Dukunganmu tercatat</Status>;

  const { laporanId } = info;
  async function dukung() {
    setPending(true);
    try {
      const res = await fetch(`/api/laporan/${laporanId}/dukung`, { method: "POST" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body.error ?? "Dukungan belum tercatat. Coba lagi.");
        return;
      }
      setDone(true);
      toast.success(`Dukunganmu untuk ${tiket} tercatat.`);
      router.refresh();
    } catch {
      toast.error("Koneksi terputus. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button variant="secondary" onClick={dukung} loading={pending} loadingText="Mengirim…" className="w-full sm:w-auto">
      <ThumbsUp className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      Dukung laporan ini
    </Button>
  );
}

function Status({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-success">
      <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      {children}
    </span>
  );
}
