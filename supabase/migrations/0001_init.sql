-- To-do app schema. Run once in the Supabase SQL editor (dev and prod projects).
-- Every row belongs to one user; Row Level Security enforces that in the database.

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 500),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index lists_user_id_idx on public.lists (user_id);
create index items_list_id_idx on public.items (list_id);
create index items_user_id_idx on public.items (user_id);

alter table public.lists enable row level security;
alter table public.items enable row level security;

-- lists: owner only
create policy "lists_select_own" on public.lists
  for select to authenticated using (user_id = (select auth.uid()));
create policy "lists_insert_own" on public.lists
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "lists_update_own" on public.lists
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "lists_delete_own" on public.lists
  for delete to authenticated using (user_id = (select auth.uid()));

-- items: owner only, and the parent list must also belong to the caller
create policy "items_select_own" on public.items
  for select to authenticated using (user_id = (select auth.uid()));
create policy "items_insert_own" on public.items
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = (select auth.uid())
    )
  );
create policy "items_update_own" on public.items
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = (select auth.uid())
    )
  );
create policy "items_delete_own" on public.items
  for delete to authenticated using (user_id = (select auth.uid()));
