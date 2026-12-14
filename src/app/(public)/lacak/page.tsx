import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SearchX } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TIKET_PATTERN } from "@/lib/tiket";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LacakForm } from "@/components/features/LacakForm";

export const metadata: Metadata = { title: "Lacak Tiket" };

export default async function LacakPage({ searchParams }: { searchParams: Promise<{ tiket?: string }> }) {
  const raw = (await searchParams).tiket;
  const tiket = typeof raw === "string" ? raw.trim().toUpperCase() : "";

  let error: string | undefined;
  let tidakDitemukan = false;
  if (tiket) {
    if (!TIKET_PATTERN.test(tiket)) {
      error = "Format belum sesuai. Contoh yang benar: LW-20261214-0001.";
    } else {
      const ada = await prisma.laporan.findUnique({ where: { tiket }, select: { tiket: true } });
      if (ada) redirect(`/laporan/${tiket}`);
      tidakDitemukan = true;
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl md:text-2xl">Lacak Tiket</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Masukkan nomor tiket untuk melihat status dan riwayat penanganan laporan.
      </p>
      <Card className="mt-6">
        <LacakForm defaultValue={tiket} error={error} />
      </Card>
      {tidakDitemukan && (
        <Card className="mt-4" flush>
          <EmptyState
            icon={SearchX}
            title={`Tiket ${tiket} tidak ditemukan`}
            description="Periksa kembali penulisan nomor tiket, termasuk tanggal dan empat digit terakhir."
          />
        </Card>
      )}
    </div>
  );
}
