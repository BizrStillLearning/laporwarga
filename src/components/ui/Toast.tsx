"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, X, type LucideIcon } from "lucide-react";

type ToastType = "success" | "error" | "info";
type ToastItem = { id: number; type: ToastType; message: string };

const STYLE: Record<ToastType, { cls: string; Icon: LucideIcon }> = {
  success: { cls: "border-success/30 text-success", Icon: CheckCircle2 },
  error: { cls: "border-danger/30 text-danger", Icon: AlertCircle },
  info: { cls: "border-info/30 text-info", Icon: Info },
};

const ToastContext = createContext<((type: ToastType, message: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const show = useCallback((type: ToastType, message: string) => {
    const id = ++nextId.current;
    setItems((all) => [...all.slice(-2), { id, type, message }]); // maksimal 3 toast
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Mobile: di atas (tidak menutupi tombol aksi bawah). Desktop: kanan atas. */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3 md:left-auto md:right-4 md:top-4 md:items-end"
      >
        {items.map((t) => (
          <ToastView key={t.id} item={t} onClose={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastView({ item, onClose }: { item: ToastItem; onClose: (id: number) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(item.id), item.type === "error" ? 6000 : 4000);
    return () => clearTimeout(timer);
  }, [item.id, item.type, onClose]);

  const { cls, Icon } = STYLE[item.type];
  return (
    <div
      role={item.type === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-card border bg-surface p-3 shadow-overlay ${cls}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
      <p className="flex-1 text-sm text-ink">{item.message}</p>
      <button
        type="button"
        onClick={() => onClose(item.id)}
        aria-label="Tutup notifikasi"
        className="-m-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn text-ink-muted hover:bg-surface-subtle"
      >
        <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}

/** `const toast = useToast(); toast.success("Tersimpan.")` */
export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast harus dipakai di dalam <ToastProvider>.");
  return {
    success: (message: string) => show("success", message),
    error: (message: string) => show("error", message),
    info: (message: string) => show("info", message),
  };
}
