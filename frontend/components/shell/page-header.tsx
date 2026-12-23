import type { ReactNode } from "react";

export function PageHeader({ title, description, actions, breadcrumb }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; breadcrumb?: ReactNode }) {
  return (
    <header className="flex min-h-[3.75rem] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-6 py-3 pl-14 md:pl-6">
      <div className="min-w-0">
        {breadcrumb ? <div className="mb-0.5 text-xs text-subtle">{breadcrumb}</div> : null}
        <h1 className="truncate text-[17px] font-semibold tracking-tight leading-snug">{title}</h1>
        {description ? <p className="mt-0.5 text-xs text-muted leading-normal">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
