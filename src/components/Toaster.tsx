"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

interface ToastAction {
  label: string;
  onAction: () => void;
}

interface Toast {
  id: number;
  message: string;
  action?: ToastAction;
}

type ShowToast = (message: string, action?: ToastAction) => void;

const ToastContext = createContext<ShowToast>(() => {});

const DURATION_MS = 4500;

/** One snackbar at a time, above the tab bar, announced politely to screen readers. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback<ShowToast>((message, action) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, action });
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--spacing-nav-clear)+8px+env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-app justify-center px-3 md:bottom-6 md:max-w-md"
      >
        {toast && (
          <div
            key={toast.id}
            className={`pointer-events-auto flex min-h-tap w-full items-center gap-3 rounded-input bg-ink py-1 pr-1 pl-4 text-base text-white shadow-glass transition-[opacity,translate] duration-200 ease-snappy ${
              visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            <span className="flex-1 py-2">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onAction();
                  setVisible(false);
                }}
                className="min-h-10 shrink-0 rounded-input px-3 font-semibold text-white underline underline-offset-4 hover:bg-white/10"
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ShowToast {
  return useContext(ToastContext);
}
