"use client";
import { Tabs as T } from "radix-ui";
import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Tabs = T.Root;

/** Tab strip with one underline that slides to the active tab. */
export function TabsList({ className, children, ...props }: ComponentProps<typeof T.List>) {
  const listRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const bar = barRef.current;
    if (!list || !bar) return;
    const place = (animate: boolean) => {
      const tab = list.querySelector<HTMLElement>("[role=tab][data-state=active]");
      bar.style.transition = animate ? "" : "none";
      bar.style.opacity = tab ? "1" : "0";
      if (tab) bar.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`;
      // Keep the active tab visible when the strip scrolls on a phone.
      if (tab && list.scrollWidth > list.clientWidth) list.scrollLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    };
    place(false);
    const changed = new MutationObserver(() => place(true));
    changed.observe(list, { subtree: true, attributes: true, attributeFilter: ["data-state"] });
    const resized = new ResizeObserver(() => place(false));
    for (const tab of list.querySelectorAll("[role=tab]")) resized.observe(tab);
    return () => {
      changed.disconnect();
      resized.disconnect();
    };
  }, []);

  return (
    <T.List ref={listRef} className={cn("relative flex max-w-full items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-border [scrollbar-width:none]", className)} {...props}>
      {children}
      <span ref={barRef} aria-hidden className="tab-indicator absolute bottom-0 left-0 h-0.5 w-px origin-left bg-accent opacity-0" />
    </T.List>
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        "relative inline-flex h-9 shrink-0 items-center gap-1.5 px-3 -outline-offset-2 text-[13px] font-medium text-muted transition-colors hover:text-fg",
        "data-[state=active]:text-fg [&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export const TabsContent = T.Content;
