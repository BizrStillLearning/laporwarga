import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeForRole } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Daftar" };

export default async function DaftarPage() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.peran));

  return (
    <>
      <h1 className="text-xl md:text-2xl">Daftar sebagai Warga</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Cukup nama, email, dan kata sandi. Identitasmu tidak ditampilkan ke publik bila memilih lapor anonim.
      </p>
      <Card className="mt-6">
        <RegisterForm />
      </Card>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-medium text-primary underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </>
  );
}
