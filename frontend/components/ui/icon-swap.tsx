import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Stacks icons in one cell and crossfades to the active one, blurring the overlap so it reads as a single change. */
export function IconSwap({ icons, active, className }: { icons: Record<string, ReactNode>; active: string; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-grid shrink-0 place-items-center", className)}>
      {Object.entries(icons).map(([key, icon]) => (
        <span key={key} data-icon={key} data-active={key === active || undefined} className="icon-swap-item col-start-1 row-start-1 grid place-items-center">
          {icon}
        </span>
      ))}
    </span>
  );
}
