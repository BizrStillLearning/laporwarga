import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <Logo />
      <span className="mt-8 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <FileQuestion className="h-6 w-6" strokeWidth={1.75} aria-hidden />
      </span>
      <p className="mt-4 text-sm font-medium tabular-nums text-ink-muted">Kode 404</p>
      <h1 className="mt-1 text-xl md:text-2xl">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-ink-muted">Alamat yang dibuka tidak tersedia atau sudah dipindahkan.</p>
      <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Link href="/" className={buttonClass("primary", "md")}>Kembali ke Beranda</Link>
        <Link href="/lacak" className={buttonClass("secondary", "md")}>Lacak Tiket</Link>
      </div>
    </main>
  );
}
