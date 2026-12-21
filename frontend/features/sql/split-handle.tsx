"use client";
import { useState } from "react";

const MIN = 120;
const MAX = 600;
const DEFAULT = 260;
const STEP = 24;

const clamp = (h: number) => Math.min(MAX, Math.max(MIN, h));

/** Past a limit the pane keeps following the pointer, but less and less (at most 64px). */
export function rubberBand(h: number, give = 64): number {
  const edge = clamp(h);
  const over = h - edge;
  return edge + Math.sign(over) * give * (1 - 1 / ((Math.abs(over) * 0.55) / give + 1));
}

/** Height of the pane above the handle, plus the props that make the handle draggable and keyboard operable. */
export function useSplit() {
  const [height, setHeight] = useState(DEFAULT);
  const [drag, setDrag] = useState<{ y: number; h: number } | null>(null);
  const [settling, setSettling] = useState(false);

  const release = () => {
    if (!drag) return;
    setDrag(null);
    setSettling(height !== clamp(height));
    setHeight(clamp(height));
  };

  return {
    paneProps: {
      style: { height },
      "data-settling": settling || undefined,
      onTransitionEnd: () => setSettling(false),
    },
    handleProps: {
      role: "separator",
      tabIndex: 0,
      "aria-orientation": "horizontal",
      "aria-label": "Resize editor",
      "aria-valuemin": MIN,
      "aria-valuemax": MAX,
      "aria-valuenow": Math.round(clamp(height)),
      "data-dragging": drag ? true : undefined,
      onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
        if (drag || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setSettling(false);
        setDrag({ y: e.clientY, h: height });
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (drag) setHeight(rubberBand(drag.h + e.clientY - drag.y));
      },
      onPointerUp: release,
      onPointerCancel: release,
      onKeyDown: (e: React.KeyboardEvent) => {
        const next = { ArrowUp: height - STEP, ArrowDown: height + STEP, Home: MIN, End: MAX }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        setHeight(clamp(next));
      },
    },
  } as const;
}
