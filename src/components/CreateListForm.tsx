"use client";

import { useActionState, useEffect, useRef } from "react";
import { createList } from "@/app/lists/actions";
import type { ListFormState } from "@/lib/lists";

const initial: ListFormState = { error: null };

export default function CreateListForm() {
  const [state, action, pending] = useActionState<ListFormState, FormData>(
    createList,
    initial,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  const errorId = "create-list-error";

  return (
    <form ref={formRef} action={action} noValidate className="mt-6">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="new-list-name">
          New list name
        </label>
        <input
          id="new-list-name"
          name="name"
          placeholder="New list name"
          aria-describedby={state.error ? errorId : undefined}
          className="min-h-11 w-full rounded border border-black/30 bg-transparent px-3 text-base dark:border-white/30"
        />
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 shrink-0 rounded bg-foreground px-4 font-medium text-background disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add list"}
        </button>
      </div>
      {state.error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}
