"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Modal confirmation using the native dialog, so Escape and focus work for free. */
export default function ConfirmDialog({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        // Only close on a true backdrop click. Keyboard "clicks" on buttons
        // bubble here too, but their target is the button, not the dialog.
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby={titleId}
      className="w-full max-w-sm rounded-lg border border-black/20 bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50 dark:border-white/20"
    >
      <div className="flex flex-col gap-3 p-5">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
