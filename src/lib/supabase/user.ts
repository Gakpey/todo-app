import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * The signed-in user, verified with Supabase. Cached per request, so the page
 * and the header share one network call instead of making one each.
 */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
