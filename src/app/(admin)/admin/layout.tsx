import { requireRole } from "@/lib/auth";
import { OperationalSidebar } from "@/components/layout/OperationalSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("admin");
  return (
    <>
      <OperationalSidebar role="admin" nama={session.nama} />
      <div className="lg:pl-sidebar">
        <main className="mx-auto w-full max-w-content px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </>
  );
}
