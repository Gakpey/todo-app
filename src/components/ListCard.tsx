"use client";

import Link from "next/link";
import { useId, useState, useTransition } from "react";
import { deleteList, renameList } from "@/app/lists/actions";
import ConfirmDialog from "@/components/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/icons";
import type { ListSummary } from "@/lib/lists";

const inputClass =
  "min-h-11 w-full rounded border border-black/30 bg-transparent px-3 text-base dark:border-white/30";
const buttonClass = "min-h-11 rounded px-3 text-sm underline";
const iconButtonClass =
  "inline-flex size-11 items-center justify-center rounded opacity-70 transition active:scale-90 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10";

export default function ListCard({ list }: { list: ListSummary }) {
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [renamingPending, startRename] = useTransition();
  const [deletingPending, startDelete] = useTransition();
  const uid = useId();
  const renameErrorId = `${uid}-rename-error`;
  const deleteErrorId = `${uid}-delete-error`;

  function submitRename(formData: FormData) {
    startRename(async () => {
      const result = await renameList(formData);
      if (result.error) {
        setRenameError(result.error);
        return;
      }
      setRenameError(null);
      setRenaming(false);
    });
  }

  function submitDelete(formData: FormData) {
    startDelete(async () => {
      const result = await deleteList(formData);
      if (result.error) {
        setDeleteError(result.error);
        return;
      }
      setDeleteError(null);
      setConfirming(false);
    });
  }

  return (
    <li className="animate-enter rounded-lg border border-black/10 p-4 dark:border-white/10">
      {renaming ? (
        <form action={submitRename} noValidate className="flex flex-col gap-2">
          <input type="hidden" name="id" value={list.id} />
          <label className="flex flex-col gap-1 text-sm font-medium">
            Rename list
            <input
              name="name"
              defaultValue={list.name}
              autoFocus
              aria-describedby={renameError ? renameErrorId : undefined}
              className={inputClass}
            />
          </label>
          {renameError && (
            <p id={renameErrorId} role="alert" className="text-sm text-red-700 dark:text-red-400">
              {renameError}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={renamingPending}
              className="min-h-11 rounded bg-foreground px-4 font-medium text-background disabled:opacity-60"
            >
              {renamingPending ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => {
                setRenameError(null);
                setRenaming(false);
              }}
              className={buttonClass}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <Link
              href={`/lists/${list.id}`}
              className="inline-block min-h-11 text-xl font-bold no-underline hover:opacity-70"
            >
              {list.name}
            </Link>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  setRenameError(null);
                  setRenaming(true);
                }}
                aria-label={`Rename “${list.name}”`}
                title="Rename"
                className={iconButtonClass}
              >
                <PencilIcon />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setConfirming(true);
                }}
                aria-label={`Delete “${list.name}”`}
                title="Delete"
                className={`${iconButtonClass} text-red-700 dark:text-red-400`}
              >
                <TrashIcon />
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
        <form action={submitDelete}>
          <input type="hidden" name="id" value={list.id} />
          <p className="text-sm">
            This also deletes every item in the list. This cannot be undone.
          </p>
          {deleteError && (
            <p id={deleteErrorId} role="alert" className="text-sm text-red-700 dark:text-red-400">
              {deleteError}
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
              disabled={deletingPending}
              aria-describedby={deleteError ? deleteErrorId : undefined}
              className="min-h-11 rounded bg-red-700 px-4 font-medium text-white disabled:opacity-60"
            >
              {deletingPending ? "Deleting…" : "Delete list"}
            </button>
          </div>
        </form>
      </ConfirmDialog>
    </li>
  );
}
