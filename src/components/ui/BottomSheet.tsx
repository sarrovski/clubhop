"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const DURATION_MS = 200;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Hide the visible title (still announced to screen readers). */
  hideTitle?: boolean;
  /** Pinned to the bottom of the sheet, in the thumb zone. */
  footer?: React.ReactNode;
  /** Optional full-bleed header (e.g. a photo). The close button floats over it. */
  media?: React.ReactNode;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, hideTitle, footer, media, children }: BottomSheetProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();

  // Mount → animate in; animate out → unmount.
  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const t = setTimeout(() => setMounted(false), DURATION_MS);
    return () => clearTimeout(t);
  }, [open]);

  // Focus, scroll lock, Escape and focus trap while open.
  useEffect(() => {
    if (!open || !mounted) return;
    const panel = panelRef.current;
    panel?.focus({ preventScroll: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      restoreRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, mounted]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 mx-auto flex max-w-app flex-col justify-end md:max-w-none md:items-center md:justify-center md:p-8">
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-scrim transition-opacity duration-200 ease-snappy ${visible ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`glass-strong relative flex max-h-[92dvh] flex-col overflow-hidden rounded-t-sheet shadow-sheet ring-1 ring-glass-edge outline-none transition-[translate,scale,opacity] duration-200 ease-snappy md:max-h-[88dvh] md:w-full md:max-w-[520px] md:rounded-sheet md:shadow-glass ${
          visible ? "translate-y-0 md:scale-100 md:opacity-100" : "translate-y-full md:translate-y-3 md:scale-[0.98] md:opacity-0"
        }`}
      >
        {media ? (
          <div className="relative shrink-0">
            {media}
            <div aria-hidden="true" className="absolute inset-x-0 top-2 mx-auto h-1 w-10 rounded-full bg-white/80 md:hidden" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="glass absolute top-3 right-3 inline-flex h-tap w-tap items-center justify-center rounded-full text-ink shadow-glass hover:bg-white"
            >
              <X aria-hidden="true" className="h-6 w-6" />
            </button>
          </div>
        ) : (
          <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-black/15 md:invisible" />
        )}
        <div className={`flex shrink-0 items-start justify-between gap-2 pl-gutter ${media ? "pt-4 pr-gutter" : "pt-1 pr-1"}`}>
          <h2 id={titleId} className={hideTitle ? "sr-only" : `${media ? "" : "pt-3"} text-title font-bold text-ink`}>
            {title}
          </h2>
          {!media && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="ml-auto inline-flex h-tap w-tap shrink-0 items-center justify-center rounded-full text-ink hover:bg-black/5"
            >
              <X aria-hidden="true" className="h-6 w-6" />
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter pb-4">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-black/5 px-gutter pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
