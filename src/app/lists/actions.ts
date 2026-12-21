"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/items";
import { validateListName, type ListFormState } from "@/lib/lists";
import { createClient } from "@/lib/supabase/server";

// Server Actions are public endpoints: every argument is untrusted. Names are
// validated here, ids must be UUIDs, and ownership is enforced by RLS. A row
// that is missing or belongs to someone else therefore looks like zero rows.

const OK: ListFormState = { error: null, ok: true };
const LIST_GONE = "This list no longer exists.";
const FAILED = "Something went wrong. Please try again.";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function fail(error: PostgrestError, fallback = FAILED): ListFormState {
  // 42501: RLS refused the row. 23503: the parent row was deleted.
  if (error.code === "42501" || error.code === "23503") {
    return { error: fallback };
  }
  console.error("Supabase lists error:", error.code);
  return { error: FAILED };
}

export async function createList(
  _prev: ListFormState,
  formData: FormData,
): Promise<ListFormState> {
  const name = field(formData, "name").trim();
  const invalid = validateListName(name);
  if (invalid) return { error: invalid };

  const supabase = await createClient();
  // user_id defaults to auth.uid(); RLS ties the new list to the caller.
  const { error } = await supabase.from("lists").insert({ name });
  if (error) return fail(error);

  revalidatePath("/");
  return OK;
}

export async function renameList(
  _prev: ListFormState,
  formData: FormData,
): Promise<ListFormState> {
  const id = field(formData, "id");
  const name = field(formData, "name").trim();
  const invalid = validateListName(name);
  if (invalid) return { error: invalid };
  if (!isUuid(id)) return { error: LIST_GONE };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lists")
    .update({ name })
    .eq("id", id)
    .select("id");
  if (error) return fail(error, LIST_GONE);
  if (!data?.length) return { error: LIST_GONE };

  revalidatePath("/");
  return OK;
}

/** The confirmation states that deleting a list also deletes its items. */
export async function deleteList(
  _prev: ListFormState,
  formData: FormData,
): Promise<ListFormState> {
  const id = field(formData, "id");
  if (!isUuid(id)) return { error: LIST_GONE };

  const supabase = await createClient();
  // Items cascade from lists in the schema, so no separate item delete is needed.
  const { data, error } = await supabase
    .from("lists")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return fail(error, LIST_GONE);
  if (!data?.length) return { error: LIST_GONE };

  revalidatePath("/");
  return OK;
}
