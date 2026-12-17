import { config } from "dotenv";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

config({ path: ".env.local", quiet: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const enabled = Boolean(url && anon && service);

type TestUser = { id: string; client: SupabaseClient };

// Skipped automatically when the service-role key is absent (CI, teammates).
describe.skipIf(!enabled)("row level security", () => {
  let admin: SupabaseClient;
  let a: TestUser;
  let b: TestUser;
  let bListId: string;
  let bItemId: string;

  async function makeUser(tag: string): Promise<TestUser> {
    const email = `rls-${tag}-${Date.now()}@example.test`;
    const password = `pw-${crypto.randomUUID()}`;
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw error;
    const client = createClient(url!, anon!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const signIn = await client.auth.signInWithPassword({ email, password });
    if (signIn.error) throw signIn.error;
    return { id: data.user.id, client };
  }

  beforeAll(async () => {
    admin = createClient(url!, service!, { auth: { persistSession: false } });
    a = await makeUser("a");
    b = await makeUser("b");
    const list = await b.client
      .from("lists")
      .insert({ name: "B's list" })
      .select()
      .single();
    if (list.error) throw list.error;
    bListId = list.data.id;
    const item = await b.client
      .from("items")
      .insert({ list_id: bListId, text: "B's item" })
      .select()
      .single();
    if (item.error) throw item.error;
    bItemId = item.data.id;
  });

  afterAll(async () => {
    if (a) await admin.auth.admin.deleteUser(a.id);
    if (b) await admin.auth.admin.deleteUser(b.id);
  });

  it("A cannot select B's lists", async () => {
    const { data } = await a.client.from("lists").select();
    expect(data).toEqual([]);
  });

  it("A cannot read B's items", async () => {
    const { data } = await a.client.from("items").select();
    expect(data).toEqual([]);
  });

  it("A cannot update or delete B's list", async () => {
    const upd = await a.client
      .from("lists")
      .update({ name: "hacked" })
      .eq("id", bListId)
      .select();
    expect(upd.data).toEqual([]);
    const del = await a.client.from("lists").delete().eq("id", bListId).select();
    expect(del.data).toEqual([]);
    const { data } = await b.client.from("lists").select().eq("id", bListId);
    expect(data?.[0].name).toBe("B's list");
  });

  it("A cannot update or delete B's item", async () => {
    const upd = await a.client
      .from("items")
      .update({ done: true })
      .eq("id", bItemId)
      .select();
    expect(upd.data).toEqual([]);
    const del = await a.client.from("items").delete().eq("id", bItemId).select();
    expect(del.data).toEqual([]);
  });

  it("A cannot insert an item into B's list", async () => {
    const { error } = await a.client
      .from("items")
      .insert({ list_id: bListId, text: "injected" });
    expect(error).not.toBeNull();
  });

  it("A cannot create a list owned by B", async () => {
    const { error } = await a.client
      .from("lists")
      .insert({ name: "spoof", user_id: b.id });
    expect(error).not.toBeNull();
  });

  it("anonymous client reads nothing", async () => {
    const anonClient = createClient(url!, anon!, {
      auth: { persistSession: false },
    });
    expect((await anonClient.from("lists").select()).data).toEqual([]);
    expect((await anonClient.from("items").select()).data).toEqual([]);
  });

  it("blank names and text are rejected", async () => {
    const list = await a.client.from("lists").insert({ name: "   " });
    expect(list.error).not.toBeNull();
    const own = await a.client
      .from("lists")
      .insert({ name: "A's list" })
      .select()
      .single();
    expect(own.error).toBeNull();
    const item = await a.client
      .from("items")
      .insert({ list_id: own.data!.id, text: "   " });
    expect(item.error).not.toBeNull();
  });

  it("deleting a list cascades its items", async () => {
    const { data: list } = await b.client
      .from("lists")
      .insert({ name: "temp" })
      .select()
      .single();
    await b.client.from("items").insert({ list_id: list!.id, text: "x" });
    await b.client.from("lists").delete().eq("id", list!.id);
    const { data: left } = await b.client
      .from("items")
      .select()
      .eq("list_id", list!.id);
    expect(left).toEqual([]);
  });
});
