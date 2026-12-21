import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Header from "@/components/Header";
import { ArrowLeftIcon } from "@/components/icons";
import ItemList from "@/components/ItemList";
import { isUuid, type Item } from "@/lib/items";
import { createClient } from "@/lib/supabase/server";

/**
 * The list, or null when the id is malformed, missing, or someone else's (RLS
 * returns no row for those). Cached per request: metadata and page share it.
 */
const getList = cache(async (id: string) => {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lists")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this list.");
  return data as { id: string; name: string } | null;
});

export async function generateMetadata({
  params,
}: PageProps<"/lists/[id]">): Promise<Metadata> {
  const list = await getList((await params).id);
  return { title: list ? `${list.name} · To-do` : "List not found · To-do" };
}

export default async function ListPage({ params }: PageProps<"/lists/[id]">) {
  const { id } = await params;
  const list = await getList(id);
  if (!list) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select("id, text, done, created_at")
    .eq("list_id", list.id);
  if (error) throw new Error("Could not load the items in this list.");

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl p-4">
        <Link
          href="/"
          aria-label="All lists"
          title="All lists"
          className="-ml-2 inline-flex size-11 items-center justify-center rounded opacity-70 transition active:scale-90 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="mt-1 text-2xl font-semibold break-words">{list.name}</h1>
        <ItemList listId={list.id} items={(data ?? []) as Item[]} />
      </main>
    </>
  );
}
