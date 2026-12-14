import Link from "next/link";
import { getSession } from "@/lib/auth";
import { PublicHeader } from "@/components/layout/PublicHeader";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader user={session} />
      <main className="mx-auto w-full max-w-content flex-1 px-4 py-6 md:px-6 md:py-10">{children}</main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-content flex-col gap-3 px-4 py-6 text-sm text-ink-muted md:flex-row md:items-center md:justify-between md:px-6">
          <p>LaporWarga · Prototipe TECHCOMFEST 2027. Seluruh data adalah simulasi.</p>
          <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/lacak" className="inline-flex min-h-[44px] items-center hover:text-ink">Lacak Tiket</Link>
            <Link href="/dashboard" className="inline-flex min-h-[44px] items-center hover:text-ink">Dashboard</Link>
            <Link href="/lapor" className="inline-flex min-h-[44px] items-center hover:text-ink">Buat Laporan</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
