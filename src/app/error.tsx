"use client";

import { RouteError } from "@/components/features/RouteError";

/** Halaman 500 umum: tanpa detail teknis (SYS-03). */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <RouteError title="Layanan sedang terganggu" reset={reset} />
    </main>
  );
}
