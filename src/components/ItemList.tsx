"use client";

import { useOptimistic, useRef, useState, useTransition, type FormEvent } from "react";
import {
  addItem,
  deleteItem,
  toggleItem,
  updateItemText,
} from "@/app/lists/[id]/actions";
import { MAX_ITEM_LENGTH, sortItems, validateItemText, type Item } from "@/lib/items";
import type { FormState } from "@/lib/types";
import { PlusIcon } from "./icons";
import ItemRow from "./ItemRow";

type Change =
  | { type: "add"; item: Item }
  | { type: "toggle"; id: string; done: boolean }
  | { type: "edit"; id: string; text: string }
  | { type: "delete"; id: string };

function applyChange(items: Item[], change: Change): Item[] {
  switch (change.type) {
    case "add":
      return [...items, change.item];
    case "toggle":
      return items.map((i) => (i.id === change.id ? { ...i, done: change.done } : i));
    case "edit":
      return items.map((i) => (i.id === change.id ? { ...i, text: change.text } : i));
    case "delete":
      return items.filter((i) => i.id !== change.id);
  }
}

const TEMP_PREFIX = "temp-";
const COUNTER_FROM = MAX_ITEM_LENGTH - 50;

/**
 * Items of one list. Every change shows at once (useOptimistic) and rolls back
 * by itself if the server refuses it; the error is then shown above the list.
 */
export default function ItemList({ listId, items }: { listId: string; items: Item[] }) {
  const [optimistic, applyOptimistic] = useOptimistic(items, applyChange);
  const [, startTransition] = useTransition();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function run(change: Change, action: () => Promise<FormState>, done: string) {
    setError(null);
    setAnnouncement(done);
    startTransition(async () => {
      applyOptimistic(change);
      const result = await action();
      if (result.error) {
        setError(result.error);
        setAnnouncement("");
      }
    });
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    const invalid = validateItemText(text);
    if (invalid) {
      setError(invalid);
      inputRef.current?.focus();
      return;
    }
    setDraft(""); // outside the transition, so the field clears immediately
    const item: Item = {
      id: `${TEMP_PREFIX}${crypto.randomUUID()}`,
      text,
      done: false,
      created_at: new Date().toISOString(),
    };
    setError(null);
    setAnnouncement(`Added “${text}”.`);
    startTransition(async () => {
      applyOptimistic({ type: "add", item });
      const result = await addItem(listId, text);
      if (result.error) {
        setError(result.error);
        setAnnouncement("");
        setDraft((current) => current || text); // give the text back
      }
    });
  }

  const sorted = sortItems(optimistic);
  const open = sorted.filter((i) => !i.done);
  const done = sorted.filter((i) => i.done);
  const total = sorted.length;

  const row = (item: Item) => (
    <ItemRow
      key={item.id}
      item={item}
      pending={item.id.startsWith(TEMP_PREFIX)}
      onToggle={(value) =>
        run(
          { type: "toggle", id: item.id, done: value },
          () => toggleItem(listId, item.id, value),
          value ? `Marked “${item.text}” done.` : `Marked “${item.text}” open.`,
        )
      }
      onSave={(text) =>
        run(
          { type: "edit", id: item.id, text },
          () => updateItemText(listId, item.id, text),
          "Saved.",
        )
      }
      onDelete={() => {
        // Keyboard users lose focus when the row disappears: send it to the add
        // field. Taps never focus the button, so phones don't pop the keyboard.
        const hadFocus = document.activeElement?.closest("li") != null;
        run(
          { type: "delete", id: item.id },
          () => deleteItem(listId, item.id),
          `Deleted “${item.text}”.`,
        );
        if (hadFocus) inputRef.current?.focus();
      }}
    />
  );

  return (
    <section aria-label="Items" className="mt-4">
      <form onSubmit={handleAdd} noValidate className="flex gap-2">
        <label htmlFor="new-item" className="sr-only">
          New item
        </label>
        <input
          ref={inputRef}
          id="new-item"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_ITEM_LENGTH}
          placeholder="Add an item…"
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "items-error" : undefined}
          className="min-h-11 min-w-0 flex-1 rounded border border-black/30 bg-transparent px-3 text-base dark:border-white/30"
        />
        <button
          type="submit"
          className="min-h-11 shrink-0 rounded bg-foreground px-4 font-medium text-background transition active:scale-95"
          aria-label="Add item"
          title="Add item"
        >
          <PlusIcon />
        </button>
      </form>
      {draft.length >= COUNTER_FROM && (
        <p className="mt-1 text-right text-xs opacity-70">
          {draft.length}/{MAX_ITEM_LENGTH}
        </p>
      )}

      {error && (
        <p id="items-error" role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {total === 0 ? (
        <p className="mt-10 text-center text-sm opacity-70">
          Nothing here yet. Add your first item above.
        </p>
      ) : (
        <>
          <div className="mt-6 flex items-center gap-3 text-sm">
            <span className="shrink-0 opacity-70">
              {done.length} of {total} done
            </span>
            <div aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
              <div
                className="h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${(done.length / total) * 100}%` }}
              />
            </div>
          </div>

          {open.length > 0 ? (
            <ul className="mt-2 divide-y divide-black/10 dark:divide-white/10">{open.map(row)}</ul>
          ) : (
            <p className="mt-6 text-center text-sm opacity-70">All done. Nice work.</p>
          )}

          {done.length > 0 && (
            <>
              <h2 className="mt-6 text-xs font-semibold tracking-wide uppercase opacity-60">
                Completed · {done.length}
              </h2>
              <ul className="mt-1 divide-y divide-black/10 dark:divide-white/10">{done.map(row)}</ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
