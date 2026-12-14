import { requireRole } from "@/lib/auth";
import { PublicHeader } from "@/components/layout/PublicHeader";

export default async function WargaLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("warga");
  return (
    <>
      <PublicHeader user={session} />
      <main className="mx-auto w-full max-w-content px-4 py-6 md:px-6 md:py-10">{children}</main>
    </>
  );
}
