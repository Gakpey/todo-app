import type { FormState } from "@/lib/types";

export const MAX_LIST_NAME_LENGTH = 100;

/** One row of `public.lists` plus the count used on the dashboard card. */
export type ListSummary = {
  id: string;
  name: string;
  created_at: string;
  openCount: number;
};

/** FormState plus a success flag, so forms can reset or close after a save. */
export type ListFormState = FormState & { ok?: boolean };

/** Returns the message to show, or null when the (already trimmed) name is valid. */
export function validateListName(name: string): string | null {
  if (!name) return "Give the list a name.";
  if (name.length > MAX_LIST_NAME_LENGTH) {
    return `Name is too long (max ${MAX_LIST_NAME_LENGTH}).`;
  }
  return null;
}
