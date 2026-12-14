import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Form GET ke /lacak: berfungsi tanpa JavaScript. */
export function LacakForm({ defaultValue = "", error }: { defaultValue?: string; error?: string }) {
  return (
    <form action="/lacak" method="get" role="search" className="w-full">
      <label htmlFor="lacak-tiket" className="mb-1.5 block text-sm font-medium text-ink">
        Lacak nomor tiket
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="lacak-tiket"
          name="tiket"
          defaultValue={defaultValue}
          placeholder="LW-20261214-0001"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby="lacak-hint"
          className={`block min-h-[48px] w-full min-w-0 rounded-btn border bg-surface px-3 text-base tabular-nums text-ink placeholder:text-ink-disabled focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 sm:flex-1 ${
            error ? "border-danger" : "border-line"
          }`}
        />
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Lacak
        </Button>
      </div>
      <p id="lacak-hint" className={`mt-1.5 text-xs ${error ? "text-danger-ink" : "text-ink-muted"}`}>
        {error ?? "Format: LW-YYYYMMDD-XXXX. Tidak perlu login."}
      </p>
    </form>
  );
}
