"use client";

import { RouteError } from "@/components/features/RouteError";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <RouteError title="Daftar laporan belum bisa dimuat" reset={reset} />;
}
