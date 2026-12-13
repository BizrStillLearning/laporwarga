import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeForRole } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk" };

export default async function MasukPage() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.peran));

  return (
    <>
      <h1 className="text-xl md:text-2xl">Masuk ke LaporWarga</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Masuk untuk membuat laporan dan memantau penanganannya.
      </p>
      <Card className="mt-6">
        <LoginForm />
      </Card>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-medium text-primary underline-offset-4 hover:underline">
          Daftar sebagai Warga
        </Link>
      </p>
    </>
  );
}
