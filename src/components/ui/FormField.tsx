import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle } from "lucide-react";

const control =
  "block w-full rounded-btn border bg-surface px-3 text-base text-ink placeholder:text-ink-disabled " +
  "transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary " +
  "disabled:bg-surface-subtle disabled:text-ink-disabled";

type Common = {
  label: string;
  hint?: string;
  error?: string;
  /** Tanda "(opsional)" di samping label. */
  optional?: boolean;
};

type InputFieldProps = Common & { as?: "input" } & InputHTMLAttributes<HTMLInputElement>;
type TextareaFieldProps = Common & { as: "textarea" } & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function FormField(props: InputFieldProps | TextareaFieldProps) {
  const autoId = useId();
  const { label, hint, error, optional, className = "", id = autoId } = props;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const a11y = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [errorId, hintId].filter(Boolean).join(" ") || undefined,
  };
  const cls = `${control} ${error ? "border-danger" : "border-line hover:border-line-strong"}`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-muted">(opsional)</span>}
      </label>

      {props.as === "textarea" ? (
        <textarea
          {...stripCommon(props)}
          {...a11y}
          className={`${cls} min-h-[120px] py-2.5`}
        />
      ) : (
        <input {...stripCommon(props)} {...a11y} className={`${cls} min-h-[44px]`} />
      )}

      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-sm text-danger-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function stripCommon<T extends Common & { as?: string; className?: string; id?: string }>(props: T) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { label, hint, error, optional, as, className, id, ...rest } = props;
  return rest;
}
