import { signOut } from "@/app/auth/actions";
import { LogOutIcon } from "@/components/icons";
import { getUser } from "@/lib/supabase/user";

/** Signed-in identity and a way out. The proxy handles route protection. */
export default async function Header() {
  const user = await getUser();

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
            aria-label="Log out"
            title="Log out"
            className="inline-flex size-11 items-center justify-center rounded opacity-70 transition active:scale-90 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
          >
            <LogOutIcon />
          </button>
        </form>
      </div>
    </header>
  );
}
