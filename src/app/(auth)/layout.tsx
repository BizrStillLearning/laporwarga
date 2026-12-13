import { PublicHeader } from "@/components/layout/PublicHeader";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicHeader user={null} />
      <main className="mx-auto flex w-full max-w-content justify-center px-4 py-8 md:py-16">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </>
  );
}
