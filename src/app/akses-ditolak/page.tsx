import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSession, homeForRole } from "@/lib/auth";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Akses Ditolak", robots: { index: false } };

export default async function AksesDitolakPage() {
  const session = await getSession();

  return (
    <>
      <PublicHeader user={session} />
      <main className="mx-auto flex max-w-content justify-center px-4 py-12 md:py-20">
        <div className="w-full max-w-md text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.75} aria-hidden />
          </span>
          <p className="mt-4 text-sm font-medium tabular-nums text-ink-muted">Kode 403</p>
          <h1 className="mt-1 text-xl md:text-2xl">Halaman ini bukan untuk akunmu</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {session
              ? "Akun yang sedang dipakai tidak memiliki izin membuka halaman tersebut. Kembali ke halaman utama akunmu atau masuk dengan akun lain."
              : "Silakan masuk dengan akun yang memiliki izin untuk membuka halaman ini."}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link href={session ? homeForRole(session.peran) : "/"} className={buttonClass("primary", "md")}>
              {session ? "Ke halaman utama akun" : "Kembali ke Beranda"}
            </Link>
            {!session && (
              <Link href="/masuk" className={buttonClass("secondary", "md")}>
                Masuk
              </Link>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
