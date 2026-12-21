import { redirect } from "next/navigation";
import CreateListForm from "@/components/CreateListForm";
import Header from "@/components/Header";
import ListCard from "@/components/ListCard";
import type { ListSummary } from "@/lib/lists";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/user";

type ListRow = {
  id: string;
  name: string;
  created_at: string;
  items: { done: boolean }[] | null;
};

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  // RLS already limits both tables to the caller. Filtering by user id as well
  // keeps the dashboard explicit: never show someone else's lists or counts.
  const { data, error } = await supabase
    .from("lists")
    .select("id, name, created_at, items!left(done)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) console.error("Supabase lists fetch error:", error.code);

  const lists: ListSummary[] = ((data ?? []) as ListRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    created_at: row.created_at,
    openCount: row.items?.filter((item) => !item.done).length ?? 0,
  }));

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl p-4">
        <h1 className="text-2xl font-semibold">Your Lists</h1>
        <CreateListForm />

        {error ? (
          <p role="alert" className="mt-6 text-sm text-red-700 dark:text-red-400">
            Couldn&apos;t load your lists. Refresh to try again.
          </p>
        ) : lists.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-black/20 p-6 text-center text-sm opacity-70 dark:border-white/20">
            No lists yet. Add one above to get started.
          </p>
        ) : (
          <ul className="mt-6 flex flex-col gap-3">
            {lists.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
