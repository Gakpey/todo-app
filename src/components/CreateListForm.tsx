"use client";

import { useRef, useState, useTransition } from "react";
import { createList } from "@/app/lists/actions";

export default function CreateListForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await createList(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      formRef.current?.reset();
    });
  }

  return (
    <form ref={formRef} action={submit} noValidate className="mt-6">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="new-list-name">
          New list name
        </label>
        <input
          id="new-list-name"
          name="name"
          placeholder="New list name"
          aria-describedby={error ? "create-list-error" : undefined}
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
      {error && (
        <p
          id="create-list-error"
          role="alert"
          className="mt-2 text-sm text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </form>
  );
}
