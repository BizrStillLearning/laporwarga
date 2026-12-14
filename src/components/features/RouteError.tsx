"use client";

import { AlertCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** ErrorState untuk error.tsx: pesan tenang + tombol pemulihan. */
export function RouteError({ title, reset }: { title: string; reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-card border border-line bg-surface px-4 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertCircle className="h-6 w-6" strokeWidth={1.75} aria-hidden />
      </span>
      <h1 className="mt-4 text-lg">{title}</h1>
      <p className="mt-1 max-w-sm text-sm text-ink-muted">Ada gangguan sementara saat mengambil data. Data laporan tetap aman.</p>
      <Button onClick={reset} className="mt-5 w-full sm:w-auto">
        <RotateCw className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Coba lagi
      </Button>
    </div>
  );
}
