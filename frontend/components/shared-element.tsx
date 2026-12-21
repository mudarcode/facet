import { ViewTransition, type ReactNode } from "react";

/**
 * Marks an element that exists on two pages, so navigating between them expands the same
 * element instead of cutting. Each name must be unique on a page.
 */
export function SharedElement({ name, children }: { name: string; children: ReactNode }) {
  return (
    <ViewTransition name={name} share="expand" default="none">
      {children}
    </ViewTransition>
  );
}
