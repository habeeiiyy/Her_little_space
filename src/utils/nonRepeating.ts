export interface NonRepeatingSelection<T extends { id: string }> {
  item: T | null;
  nextDisplayedIds: string[];
  didCycleDeck: boolean;
}

/**
 * Selects the next item from `pool` without repeating any ID in `displayedIds`.
 * Only resets the cycle for this pool once every item in `pool` has been shown,
 * still avoiding the most recently displayed item when possible.
 */
export function selectNextUnseenItem<T extends { id: string }>(
  pool: readonly T[],
  displayedIds: readonly string[],
  lastItemId?: string | null,
): NonRepeatingSelection<T> {
  if (pool.length === 0) {
    return {
      item: null,
      nextDisplayedIds: [...displayedIds],
      didCycleDeck: false,
    };
  }

  const seenSet = new Set(displayedIds);
  const unseen = pool.filter((candidate) => !seenSet.has(candidate.id));

  if (unseen.length > 0) {
    const chosen = unseen[0];
    return {
      item: chosen,
      nextDisplayedIds: [...displayedIds, chosen.id],
      didCycleDeck: false,
    };
  }

  // Every item in this pool has been displayed during this tab session.
  // Clear only this pool's IDs so we can gently restart without repeating the immediate last item.
  const poolIdSet = new Set(pool.map((entry) => entry.id));
  const remainingOtherPoolIds = displayedIds.filter(
    (id) => !poolIdSet.has(id),
  );
  const chosen =
    pool.find((candidate) => candidate.id !== lastItemId) ?? pool[0];

  return {
    item: chosen,
    nextDisplayedIds: [...remainingOtherPoolIds, chosen.id],
    didCycleDeck: true,
  };
}
