"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { deleteList, renameList } from "@/app/lists/actions";
import ConfirmDialog from "@/components/ConfirmDialog";
import type { ListFormState, ListSummary } from "@/lib/lists";

const inputClass =
  "min-h-11 w-full rounded border border-black/30 bg-transparent px-3 text-base dark:border-white/30";
const buttonClass = "min-h-11 rounded px-3 text-sm underline";

export default function ListCard({ list }: { list: ListSummary }) {
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [renameState, renameAction, renamePending] = useActionState<
    ListFormState,
    FormData
  >(renameList, { error: null });
  const [deleteState, deleteAction, deletePending] = useActionState<
    ListFormState,
    FormData
  >(deleteList, { error: null });
  const renameFormRef = useRef<HTMLFormElement>(null);
  const uid = useId();
  const renameErrorId = `${uid}-rename-error`;
  const deleteErrorId = `${uid}-delete-error`;

  useEffect(() => {
    if (renameState.ok) {
      renameFormRef.current?.reset();
      setRenaming(false);
    }
  }, [renameState]);

  useEffect(() => {
    if (deleteState.ok) setConfirming(false);
  }, [deleteState]);

  return (
    <li className="rounded-lg border border-black/10 p-4 dark:border-white/10">
      {renaming ? (
        <form
          ref={renameFormRef}
          action={renameAction}
          noValidate
          className="flex flex-col gap-2"
        >
          <input type="hidden" name="id" value={list.id} />
          <label className="flex flex-col gap-1 text-sm font-medium">
            Rename list
            <input
              name="name"
              defaultValue={list.name}
              autoFocus
              aria-describedby={renameState.error ? renameErrorId : undefined}
              className={inputClass}
            />
          </label>
          {renameState.error && (
            <p id={renameErrorId} role="alert" className="text-sm text-red-700 dark:text-red-400">
              {renameState.error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={renamePending}
              className="min-h-11 rounded bg-foreground px-4 font-medium text-background disabled:opacity-60"
            >
              {renamePending ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setRenaming(false)} className={buttonClass}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <Link
              href={`/lists/${list.id}`}
              className="inline-block min-h-11 text-lg font-medium underline"
            >
              {list.name}
            </Link>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setRenaming(true)}
                className={buttonClass}
              >
                Rename
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className={`${buttonClass} text-red-700 dark:text-red-400`}
              >
                Delete
              </button>
            </div>
          </div>
          <p className="mt-1 text-sm opacity-70">{list.openCount} open</p>
        </>
      )}

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Delete “${list.name}”?`}
      >
        <form action={deleteAction}>
          <input type="hidden" name="id" value={list.id} />
          <p className="text-sm">
            This also deletes every item in the list. This cannot be undone.
          </p>
          {deleteState.error && (
            <p id={deleteErrorId} role="alert" className="text-sm text-red-700 dark:text-red-400">
              {deleteState.error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={buttonClass}
              autoFocus
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deletePending}
              aria-describedby={deleteState.error ? deleteErrorId : undefined}
              className="min-h-11 rounded bg-red-700 px-4 font-medium text-white disabled:opacity-60"
            >
              {deletePending ? "Deleting…" : "Delete list"}
            </button>
          </div>
        </form>
      </ConfirmDialog>
    </li>
  );
}
