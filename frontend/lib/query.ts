import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Seed a detail query from its list, so opening an item is instant. Skipped when the list
 * was invalidated: editors copy this data into state, so they must not start from an old copy.
 */
export function freshListItem<L, T>(qc: QueryClient, listKey: QueryKey, pick: (list: L) => T | undefined) {
  const list = qc.getQueryState<L>(listKey);
  const fresh = list && !list.isInvalidated ? list : undefined;
  return {
    initialData: () => (fresh?.data ? pick(fresh.data) : undefined),
    initialDataUpdatedAt: fresh?.dataUpdatedAt,
  };
}
