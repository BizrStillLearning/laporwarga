import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OperationalSidebar } from "@/components/layout/OperationalSidebar";

export default async function PetugasLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("petugas");
  // requireRole menjamin instansiId terisi untuk petugas.
  const instansi = await prisma.instansi.findUnique({ where: { id: session.instansiId! }, select: { nama: true } });
  return (
    <>
      <OperationalSidebar role="petugas" nama={session.nama} instansi={instansi?.nama} />
      <div className="lg:pl-sidebar">
        <main className="mx-auto w-full max-w-content px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </>
  );
}
