"use client";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { memo, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Holds the last open content while the dialog animates out, so state that callers
 * reset on close (the row being deleted, a chosen file) doesn't flash empty.
 */
const HoldWhileClosing = memo(
  function HoldWhileClosing({ children }: { open: boolean; children: ReactNode }) {
    return children;
  },
  (_, next) => !next.open,
);

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 motion-overlay bg-black/30 backdrop-blur-[2px]" />
        <D.Content
          className={cn(
            "motion-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[88vh] w-[min(560px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-border bg-surface shadow-md",
            className,
          )}
        >
          <HoldWhileClosing open={open}>
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <D.Title className="text-[15px] font-semibold tracking-tight">{title}</D.Title>
                {description ? <D.Description className="mt-0.5 text-[13px] text-muted">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
              </div>
              <D.Close className="-my-1 -mr-1.5 grid size-8 shrink-0 place-items-center rounded-md text-subtle transition-[color,background-color,scale] hover:bg-surface-2 hover:text-fg active:scale-[0.94]" aria-label="Close">
                <X className="size-4" />
              </D.Close>
            </div>
            <div className="scroll-thin overflow-y-auto px-5 py-4">{children}</div>
            {footer ? <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div> : null}
          </HoldWhileClosing>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
