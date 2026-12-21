"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { isUuid, validateItemText } from "@/lib/items";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

// Server Actions are public endpoints: every argument is untrusted. Ownership is
// enforced by Row Level Security, so a row that is missing or belongs to someone
// else looks the same here: zero rows affected.

const OK: FormState = { error: null };
const ITEM_GONE = "That item no longer exists. Refresh the page.";
const LIST_GONE = "This list no longer exists.";
const FAILED = "Something went wrong. Please try again.";

/** Trimmed text, or "" for anything that is not a string (e.g. null from a direct call). */
function cleanText(text: unknown): string {
  return typeof text === "string" ? text.trim() : "";
}

function refresh(listId: string) {
  revalidatePath(`/lists/${listId}`);
  revalidatePath("/"); // open-item counts on the lists dashboard
}

function fail(error: PostgrestError, fallback = FAILED): FormState {
  // 42501: RLS refused the row. 23503: the parent list was deleted.
  if (error.code === "42501" || error.code === "23503") return { error: fallback };
  console.error("Supabase items error:", error.code);
  return { error: FAILED };
}

export async function addItem(listId: string, text: string): Promise<FormState> {
  if (!isUuid(listId)) return { error: LIST_GONE };
  const trimmed = cleanText(text);
  const invalid = validateItemText(trimmed);
  if (invalid) return { error: invalid };

  const supabase = await createClient();
  // user_id defaults to auth.uid(); RLS checks the list is the caller's.
  const { error } = await supabase
    .from("items")
    .insert({ list_id: listId, text: trimmed });
  if (error) return fail(error, LIST_GONE);

  refresh(listId);
  return OK;
}

/** Runs an update on one item of one list and reports a missing row. */
async function updateItem(
  listId: string,
  itemId: string,
  values: { text: string } | { done: boolean },
): Promise<FormState> {
  if (!isUuid(listId) || !isUuid(itemId)) return { error: ITEM_GONE };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .update(values)
    .eq("id", itemId)
    .eq("list_id", listId)
    .select("id");
  if (error) return fail(error, ITEM_GONE);
  if (!data?.length) return { error: ITEM_GONE };

  refresh(listId);
  return OK;
}

export async function updateItemText(
  listId: string,
  itemId: string,
  text: string,
): Promise<FormState> {
  const trimmed = cleanText(text);
  const invalid = validateItemText(trimmed);
  if (invalid) return { error: invalid };
  return updateItem(listId, itemId, { text: trimmed });
}

/** Sets the done state explicitly (not a flip), so a retried request is harmless. */
export async function toggleItem(
  listId: string,
  itemId: string,
  done: boolean,
): Promise<FormState> {
  return updateItem(listId, itemId, { done: done === true });
}

export async function deleteItem(
  listId: string,
  itemId: string,
): Promise<FormState> {
  if (!isUuid(listId) || !isUuid(itemId)) return { error: ITEM_GONE };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .delete()
    .eq("id", itemId)
    .eq("list_id", listId)
    .select("id");
  if (error) return fail(error, ITEM_GONE);
  if (!data?.length) return { error: ITEM_GONE };

  refresh(listId);
  return OK;
}
