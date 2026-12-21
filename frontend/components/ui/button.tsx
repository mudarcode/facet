import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconSwap } from "./icon-swap";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "icon" | "icon-sm";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover shadow-[var(--highlight),var(--shadow-sm)]",
  secondary: "bg-surface-2 text-fg hover:bg-surface-3 border border-border",
  outline: "bg-surface text-fg border border-border hover:bg-surface-2 hover:border-border-strong shadow-sm",
  ghost: "text-muted hover:text-fg hover:bg-surface-2",
  danger: "bg-danger text-white hover:opacity-90 shadow-sm",
};
const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs gap-1.5",
  md: "h-8 px-3 text-[13px] gap-2",
  // The invisible inset grows the hit area past the drawn box (Fitts's law).
  icon: "h-8 w-8 after:absolute after:-inset-1",
  "icon-sm": "h-7 w-7 after:absolute after:-inset-1.5",
};

export function buttonClasses({ variant = "secondary", size = "md", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(
    "relative inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out select-none active:scale-[0.97]",
    "disabled:pointer-events-none disabled:not-data-loading:opacity-50 [&_svg]:size-3.5 [&_svg]:shrink-0",
    variants[variant],
    sizes[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Leading icon. It crossfades to a spinner while loading and to a tick once confirmed, so the width never changes. */
  icon?: ReactNode;
  loading?: boolean;
  confirmed?: boolean;
}

const spinner = <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "secondary", size = "md", icon, loading, confirmed, disabled, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      data-loading={loading || undefined}
      className={buttonClasses({ variant, size, className: cn(confirmed && "pulse-confirm", className) })}
      {...props}
    >
      {icon ? (
        <>
          <IconSwap icons={{ idle: icon, loading: spinner, done: <Check /> }} active={loading ? "loading" : confirmed ? "done" : "idle"} />
          {children}
        </>
      ) : loading !== undefined ? (
        <>
          <span className={cn("inline-flex items-center gap-[inherit] transition-opacity duration-150", loading && "opacity-0")}>{children}</span>
          {loading ? <span aria-hidden className="absolute inset-0 grid place-items-center">{spinner}</span> : null}
        </>
      ) : (
        children
      )}
    </button>
  );
});
