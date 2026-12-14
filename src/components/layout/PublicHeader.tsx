"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, LogOut, Menu, Plus, UserRound, X } from "lucide-react";
import type { Session } from "@/lib/auth";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { useLogout } from "./useLogout";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/lacak", label: "Lacak Tiket" },
  { href: "/dashboard", label: "Dashboard" },
];

type HeaderUser = Pick<Session, "nama" | "peran"> | null;

// Tautan akun per peran: Warga ke daftar laporannya, staf kembali ke panel masing-masing.
const AKUN_LINK = {
  warga: { href: "/laporan-saya", label: "Laporan Saya" },
  admin: { href: "/admin/antrean", label: "Panel Admin" },
  petugas: { href: "/petugas/tugas", label: "Panel Petugas" },
} as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function PublicHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { logout, pending } = useLogout();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isWarga = user?.peran === "warga";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-content items-center gap-4 px-4 md:px-6">
        <Logo />

        <nav aria-label="Navigasi utama" className="ml-6 hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className="rounded-btn px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface-subtle hover:text-ink aria-[current=page]:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link href={AKUN_LINK[user.peran].href} className={buttonClass("ghost", "sm")}>
                <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {AKUN_LINK[user.peran].label}
              </Link>
              <span className="flex items-center gap-1.5 px-2 text-sm text-ink-muted">
                <UserRound className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                <span className="max-w-[140px] truncate">{user.nama}</span>
              </span>
              <button type="button" onClick={logout} disabled={pending} className={buttonClass("ghost", "sm")}>
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link href="/masuk" className={buttonClass("ghost", "sm")}>
                Masuk
              </Link>
              <Link href="/daftar" className={buttonClass("secondary", "sm")}>
                Daftar
              </Link>
            </>
          )}
          {(!user || isWarga) && (
            <Link href="/lapor" className={buttonClass("primary", "sm", "ml-1")}>
              <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Lapor Sekarang
            </Link>
          )}
        </div>

        {/* Mobile: CTA Lapor tetap terlihat + tombol menu */}
        <div className="ml-auto flex items-center gap-1 md:hidden">
          {(!user || isWarga) && (
            <Link href="/lapor" className={buttonClass("primary", "sm", "h-11")}>
              <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Lapor
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className={buttonClass("ghost", "icon")}
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div id="menu-mobile" className="border-t border-line bg-surface md:hidden">
          <nav aria-label="Navigasi utama" className="flex flex-col px-2 py-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="flex min-h-[44px] items-center rounded-btn px-3 text-base font-medium text-ink hover:bg-surface-subtle aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary"
              >
                {item.label}
              </Link>
            ))}
            {user && (
              <Link
                href={AKUN_LINK[user.peran].href}
                className="flex min-h-[44px] items-center rounded-btn px-3 text-base font-medium text-ink hover:bg-surface-subtle"
              >
                {AKUN_LINK[user.peran].label}
              </Link>
            )}
          </nav>
          <div className="border-t border-line px-4 py-3">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm text-ink-muted">Masuk sebagai {user.nama}</span>
                <button type="button" onClick={logout} disabled={pending} className={buttonClass("secondary", "md")}>
                  <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  Keluar
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/masuk" className={buttonClass("secondary", "md")}>
                  Masuk
                </Link>
                <Link href="/daftar" className={buttonClass("primary", "md")}>
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
