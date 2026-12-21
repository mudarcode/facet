import { useCallback, useEffect, useRef, useState } from "react";

/** A flag that turns itself off again: call `confirm()` when an action succeeds to show a brief "done" state. */
export function useConfirmed(ms = 1400): [boolean, () => void] {
  const [confirmed, setConfirmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const confirm = useCallback(() => {
    clearTimeout(timer.current);
    setConfirmed(true);
    timer.current = setTimeout(() => setConfirmed(false), ms);
  }, [ms]);
  return [confirmed, confirm];
}
