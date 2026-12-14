import { SearchX } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LacakForm } from "@/components/features/LacakForm";

export default function TiketTidakDitemukan() {
  return (
    <div className="mx-auto max-w-xl">
      <Card flush>
        <EmptyState
          icon={SearchX}
          title="Nomor tiket tidak ditemukan"
          description="Periksa kembali penulisan nomor tiket. Formatnya LW-YYYYMMDD-XXXX, misalnya LW-20261214-0001."
        />
      </Card>
      <Card className="mt-4">
        <LacakForm />
      </Card>
    </div>
  );
}
