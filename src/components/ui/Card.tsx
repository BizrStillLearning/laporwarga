import type { HTMLAttributes, ReactNode } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  title?: ReactNode;
  description?: ReactNode;
  /** Aksi sekunder di kanan judul. */
  action?: ReactNode;
  /** Matikan padding bawaan, mis. untuk tabel atau peta yang menempel ke tepi. */
  flush?: boolean;
};

export function Card({ title, description, action, flush, className = "", children, ...props }: CardProps) {
  const pad = flush ? "" : "p-4 md:p-6";
  return (
    <div className={`rounded-card border border-line bg-surface shadow-card ${className}`} {...props}>
      {(title || action) && (
        <div className={`flex items-start justify-between gap-3 ${flush ? "p-4 md:px-6" : "px-4 pt-4 md:px-6 md:pt-6"}`}>
          <div className="min-w-0">
            {title && <h2 className="text-lg">{title}</h2>}
            {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={title || action ? (flush ? "" : "px-4 pb-4 pt-4 md:px-6 md:pb-6") : pad}>{children}</div>
    </div>
  );
}
