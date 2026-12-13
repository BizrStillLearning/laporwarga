import Link from "next/link";
import { MapPin } from "lucide-react";

export function Logo({ href = "/", inverted = false }: { href?: string; inverted?: boolean }) {
  return (
    <Link href={href} className="inline-flex min-h-[44px] items-center gap-2 rounded-btn">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-btn ${inverted ? "bg-white text-primary" : "bg-primary text-white"}`}
      >
        <MapPin className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
      </span>
      <span className={`font-heading text-lg font-bold tracking-tight ${inverted ? "text-white" : "text-ink"}`}>
        Lapor<span className={inverted ? "text-accent-soft" : "text-primary"}>Warga</span>
      </span>
    </Link>
  );
}
