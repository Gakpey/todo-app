export const MAX_ITEM_LENGTH = 500;

/** One row of `public.items`, as the items screen reads it. */
export type Item = {
  id: string;
  text: string;
  done: boolean;
  created_at: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True for a well-formed UUID. Lets us skip the database for garbage ids. */
export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

/** Returns the message to show, or null when the (already trimmed) text is valid. */
export function validateItemText(text: string): string | null {
  if (!text) return "Write something first.";
  if (text.length > MAX_ITEM_LENGTH) {
    return `Item is too long (max ${MAX_ITEM_LENGTH}).`;
  }
  return null;
}

/**
 * Open items first, then done items. Each group is oldest first, with the id as
 * a tie-breaker so the order never jumps between renders.
 */
export function sortItems(items: readonly Item[]): Item[] {
  return [...items].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      a.created_at.localeCompare(b.created_at) ||
      a.id.localeCompare(b.id),
  );
}
