"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, RotateCw, ThumbsUp } from "lucide-react";
import type { StatusLaporan } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { formatTanggal } from "@/lib/format";

type Serupa = {
  id: number;
  tiket: string;
  judul: string;
  status: StatusLaporan;
  createdAt: string;
  jarakMeter: number;
  jumlahDukungan: number;
  milikSendiri: boolean;
  sudahDidukung: boolean;
};

type State = { kind: "loading" } | { kind: "error" } | { kind: "ok"; items: Serupa[] };

/** Panel laporan serupa (≤50 m). Tidak memblokir pembuatan laporan baru. */
export function SimilarReports({ kategoriId, lat, lng }: { kategoriId: number; lat: number; lng: number }) {
  const toast = useToast();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState<number | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ kind: "loading" });
    // Debounce agar menggeser pin tidak memicu banyak request.
    const timer = setTimeout(async () => {
      try {
        const qs = new URLSearchParams({ kategoriId: String(kategoriId), lat: String(lat), lng: String(lng) });
        const res = await fetch(`/api/laporan/serupa?${qs}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error();
        const body = (await res.json()) as { data: Serupa[] };
        setState({ kind: "ok", items: body.data });
      } catch {
        if (!ctrl.signal.aborted) setState({ kind: "error" });
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [kategoriId, lat, lng, reload]);

  async function dukung(item: Serupa) {
    setPendingId(item.id);
    try {
      const res = await fetch(`/api/laporan/${item.id}/dukung`, { method: "POST" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body.error ?? "Dukungan belum tercatat. Coba lagi.");
        return;
      }
      setState((s) =>
        s.kind === "ok"
          ? {
              kind: "ok",
              items: s.items.map((x) =>
                x.id === item.id ? { ...x, sudahDidukung: true, jumlahDukungan: body.jumlahDukungan } : x,
              ),
            }
          : s,
      );
      toast.success(`Dukunganmu untuk ${item.tiket} tercatat.`);
    } catch {
      toast.error("Koneksi terputus. Coba lagi.");
    } finally {
      setPendingId(null);
    }
  }

  if (state.kind === "loading") {
    return (
      <SkeletonGroup label="Mencari laporan serupa…">
        <div className="space-y-2 rounded-card border border-line bg-surface p-4">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-12 w-full" />
        </div>
      </SkeletonGroup>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">Laporan serupa belum bisa dimuat. Kamu tetap bisa melanjutkan.</p>
        <Button variant="secondary" size="sm" onClick={() => setReload((n) => n + 1)}>
          <RotateCw className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Coba lagi
        </Button>
      </div>
    );
  }

  if (state.items.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-card border border-line bg-surface p-4 text-sm text-ink-muted">
        <Check className="h-4 w-4 shrink-0 text-success" strokeWidth={1.75} aria-hidden />
        Belum ada laporan aktif serupa dalam radius 50 meter.
      </p>
    );
  }

  return (
    <section aria-labelledby="serupa-title" className="rounded-card border border-warning/40 bg-warning-soft p-4">
      <h3 id="serupa-title" className="flex items-center gap-2 text-base">
        <AlertTriangle className="h-5 w-5 shrink-0 text-warning" strokeWidth={1.75} aria-hidden />
        <span className="tabular-nums">{state.items.length}</span> laporan serupa di sekitar titik ini
      </h3>
      <p className="mt-1 text-sm text-ink-muted">
        Jika masalahnya sama, cukup beri dukungan. Jika berbeda, lanjutkan membuat laporan baru.
      </p>
      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-btn border border-line bg-surface">
        {state.items.map((item) => (
          <li key={item.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold tabular-nums text-ink">{item.tiket}</span>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-1 truncate text-sm text-ink">{item.judul}</p>
              <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
                ±{item.jarakMeter} m · {formatTanggal(item.createdAt)} · {item.jumlahDukungan} dukungan
              </p>
            </div>
            {item.milikSendiri ? (
              <span className="text-sm text-ink-muted">Laporanmu</span>
            ) : item.sudahDidukung ? (
              <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-success">
                <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Sudah didukung
              </span>
            ) : (
              <Button
                variant="secondary"
                onClick={() => dukung(item)}
                loading={pendingId === item.id}
                loadingText="Mengirim…"
                className="w-full sm:w-auto"
                aria-label={`Dukung laporan ${item.tiket}`}
              >
                <ThumbsUp className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Dukung
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
