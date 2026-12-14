import { useId, useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import { border, iconButton, surface } from "./styles";

export default function Dialog({ title, children, onClose, busy, closeLabel = "Close" }) {
  const ref = useRef(null);
  const titleId = useId();

  // Close before React removes the dialog so the browser can return focus to its opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto text-slate-900 backdrop:bg-slate-950/55 dark:text-white ${surface}`}
    >
      <header className={`sticky top-0 z-10 flex items-center justify-between gap-3 border-b bg-white px-4 py-3 dark:bg-[#131233] sm:px-5 ${border}`}>
        <h2 id={titleId} className="text-lg font-medium">{title}</h2>
        <button type="button" disabled={busy} className={iconButton} aria-label={closeLabel} onClick={onClose}>
          <X className="size-4.5" aria-hidden="true" />
        </button>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </dialog>
  );
}
