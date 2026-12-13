"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, ClipboardList, Inbox, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { useLogout } from "./useLogout";

type OperationalRole = "admin" | "petugas";
type NavItem = { href: string; label: string; icon: LucideIcon };

const MENU: Record<OperationalRole, NavItem[]> = {
  admin: [
    { href: "/admin/antrean", label: "Antrean Verifikasi", icon: Inbox },
    { href: "/dashboard", label: "Dashboard Publik", icon: BarChart3 },
  ],
  petugas: [
    { href: "/petugas/tugas", label: "Daftar Tugas", icon: ClipboardList },
    { href: "/dashboard", label: "Dashboard Publik", icon: BarChart3 },
  ],
};

const ROLE_LABEL: Record<OperationalRole, string> = { admin: "Admin", petugas: "Petugas" };

type Props = {
  role: OperationalRole;
  nama: string;
  /** Nama instansi untuk Petugas. */
  instansi?: string | null;
};

/**
 * Sidebar Admin/Petugas. Desktop (lg+): tetap 248px di kiri — bungkus konten dengan `lg:pl-sidebar`.
 * Mobile/tablet: bar atas + drawer.
 */
export function OperationalSidebar({ role, nama, instansi }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const panel = (
    <SidebarPanel role={role} nama={nama} instansi={instansi} pathname={pathname} onClose={() => setOpen(false)} />
  );

  return (
    <>
      {/* Mobile/tablet top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-surface px-2 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="sidebar-drawer"
          aria-label="Buka menu"
          className={buttonClass("ghost", "icon")}
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
        <Logo href={MENU[role][0].href} />
      </div>

      {/* Desktop fixed */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-sidebar border-r border-line bg-surface lg:block">
        {panel}
      </aside>

      {/* Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-hidden />
          <aside id="sidebar-drawer" className="absolute inset-y-0 left-0 w-[min(85vw,248px)] bg-surface shadow-overlay">
            {panel}
          </aside>
        </div>
      )}
    </>
  );
}

function SidebarPanel({
  role,
  nama,
  instansi,
  pathname,
  onClose,
}: Props & { pathname: string; onClose: () => void }) {
  const { logout, pending } = useLogout();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4">
        <Logo href={MENU[role][0].href} />
        <button type="button" onClick={onClose} aria-label="Tutup menu" className={buttonClass("ghost", "icon", "lg:hidden")}>
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      <nav aria-label={`Navigasi ${ROLE_LABEL[role]}`} className="flex-1 space-y-1 px-3 py-2">
        {MENU[role].map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-btn px-3 text-sm font-medium transition-colors ${
                active ? "bg-primary-soft text-primary" : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-3">
        <div className="px-3 pb-2">
          <p className="truncate text-sm font-medium text-ink">{nama}</p>
          <p className="truncate text-xs text-ink-muted">
            {ROLE_LABEL[role]}
            {instansi ? ` · ${instansi}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={pending}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-btn px-3 text-sm font-medium text-ink-muted hover:bg-surface-subtle hover:text-ink disabled:opacity-60"
        >
          <LogOut className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          Keluar
        </button>
      </div>
    </div>
  );
}
