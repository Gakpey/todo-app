"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { MAX_ITEM_LENGTH, validateItemText, type Item } from "@/lib/items";

type Props = {
  item: Item;
  /** Saved optimistically but not yet confirmed by the server. */
  pending: boolean;
  onToggle: (done: boolean) => void;
  onSave: (text: string) => void;
  onDelete: () => void;
};

const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded opacity-60 transition active:scale-90 hover:bg-black/5 hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none dark:hover:bg-white/10";

export default function ItemRow({ item, pending, onToggle, onSave, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(item.text);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const textId = useId();
  const errorId = useId();

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      editButtonRef.current?.focus();
    }
  }, [editing]);

  function startEditing() {
    setValue(item.text);
    setError(null);
    setEditing(true);
  }

  function stopEditing(keepFocus: boolean) {
    restoreFocus.current = keepFocus;
    setError(null);
    setEditing(false);
  }

  function save(keepFocus: boolean) {
    const text = value.trim();
    if (text === item.text) return stopEditing(keepFocus);
    const invalid = validateItemText(text);
    if (invalid) {
      setError(invalid);
      inputRef.current?.focus();
      return;
    }
    stopEditing(keepFocus);
    onSave(text);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      save(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      stopEditing(true);
    }
  }

  return (
    <li
      aria-busy={pending || undefined}
      className={`group flex items-center gap-1 py-1 transition-opacity motion-reduce:transition-none ${pending ? "opacity-60" : ""}`}
    >
      <label className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          checked={item.done}
          disabled={pending}
          onChange={(e) => onToggle(e.target.checked)}
          aria-label={item.text}
          className="size-5 cursor-pointer accent-foreground"
        />
      </label>

      {editing ? (
        <div className="min-w-0 flex-1">
          <label htmlFor={`${textId}-edit`} className="sr-only">
            Edit item
          </label>
          <input
            ref={inputRef}
            id={`${textId}-edit`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => save(false)}
            maxLength={MAX_ITEM_LENGTH}
            enterKeyHint="done"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="min-h-10 w-full rounded border border-black/30 bg-transparent px-2 text-base dark:border-white/30"
          />
          {error && (
            <p id={errorId} role="alert" className="mt-1 text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
      ) : (
        <span
          id={textId}
          onDoubleClick={pending ? undefined : startEditing}
          className={`min-w-0 flex-1 py-2 break-words whitespace-pre-wrap transition-[color,opacity] duration-200 motion-reduce:transition-none ${
            item.done ? "line-through decoration-2 opacity-50" : ""
          }`}
        >
          {item.text}
        </span>
      )}

      {!editing && (
        <button
          ref={editButtonRef}
          type="button"
          onClick={startEditing}
          disabled={pending}
          aria-label={`Edit “${item.text}”`}
          title="Edit"
          className={iconButton}
        >
          <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4">
            <path d="M13.6 2.6a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L8 15.8l-4.3 1a.6.6 0 0 1-.7-.7l1-4.3 9.6-9.2Z" />
          </svg>
        </button>
      )}
      <button
        type="button"
        onClick={onDelete}
        // Keep blur-to-save from firing first when deleting from edit mode.
        onMouseDown={(e) => e.preventDefault()}
        disabled={pending}
        aria-label={`Delete “${item.text}”`}
        title="Delete"
        className={`${iconButton} hover:text-red-700 dark:hover:text-red-400`}
      >
        <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4">
          <path
            fillRule="evenodd"
            d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h.1l.8 10.1A2 2 0 0 0 6.9 18h6.2a2 2 0 0 0 2-1.9L15.9 6h.1a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm1 6a1 1 0 0 1 1 1v5a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1Zm3 0a1 1 0 0 1 1 1v5a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1Z"
          />
        </svg>
      </button>
    </li>
  );
}
