"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function CopyTicketButton({ tiket }: { tiket: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(tiket);
      setCopied(true);
      toast.success(`Nomor tiket ${tiket} disalin.`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Gagal menyalin. Salin nomor tiket secara manual.");
    }
  }

  return (
    <Button variant="secondary" size="lg" onClick={copy} className="w-full sm:w-auto">
      {copied ? (
        <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      ) : (
        <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      )}
      {copied ? "Tersalin" : "Salin tiket"}
    </Button>
  );
}
