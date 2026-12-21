import { signOut } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";

/** Signed-in identity and a way out. The proxy handles route protection. */
export default async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <span className="font-semibold">To-do</span>
        {user?.email && (
          <span className="truncate text-sm opacity-70" title={user.email}>
            {user.email}
          </span>
        )}
        <form action={signOut} className="ml-auto">
          <button
            type="submit"
            className="min-h-11 rounded px-3 text-sm underline"
          >
            Log out
          </button>
        </form>
      </div>
    </header>
  );
}
