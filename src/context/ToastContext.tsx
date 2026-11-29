"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ToastActions {
  addToast: (message: string, type?: ToastType, title?: string) => void;
  removeToast: (id: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

interface ToastContextType extends ToastActions {
  toasts: ToastItem[];
}

const ToastContext = createContext<ToastContextType | null>(null);
const ToastActionsContext = createContext<ToastActions | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: ToastType = "info", title?: string) => {
      const id = "toast-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      setToasts((prev) => [...prev, { id, type, title, message }]);

      // Auto dismiss after 4 seconds
      setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast]
  );

  const success = useCallback(
    (message: string, title?: string) => addToast(message, "success", title),
    [addToast]
  );

  const error = useCallback(
    (message: string, title?: string) => addToast(message, "error", title),
    [addToast]
  );

  const info = useCallback(
    (message: string, title?: string) => addToast(message, "info", title),
    [addToast]
  );

  const actions = useMemo(
    () => ({ addToast, removeToast, success, error, info }),
    [addToast, removeToast, success, error, info]
  );

  const value = useMemo(() => ({ ...actions, toasts }), [actions, toasts]);

  return (
    <ToastActionsContext.Provider value={actions}>
      <ToastContext.Provider value={value}>
        {children}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="false"
          aria-label="Notifications"
          className="toast-viewport fixed bottom-6 left-4 right-4 z-50 flex max-w-sm flex-col gap-3 pointer-events-none sm:left-auto sm:right-6 sm:w-full"
        >
          <AnimatePresence>
            {toasts.map((toast) => {
              const isError = toast.type === "error";
              const isSuccess = toast.type === "success";

              return (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className={`pointer-events-auto flex items-start gap-3 rounded-lg border p-4 shadow-lg ${
                    isError
                      ? "border-red-200 bg-red-50 text-[#9e1e30]"
                      : isSuccess
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-[#ded5c8] bg-[#fffdf8] text-[#24211e]"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isError ? (
                      <AlertCircle className="w-5 h-5 text-red-600" aria-hidden="true" />
                    ) : isSuccess ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Info className="w-5 h-5 text-[#b41429]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {toast.title && (
                      <h4 className="mb-0.5 text-sm font-semibold text-[#24211e]">{toast.title}</h4>
                    )}
                    <p className="text-xs leading-relaxed opacity-90">{toast.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeToast(toast.id)}
                    aria-label={`Dismiss ${toast.title || "notification"}`}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[#645b50] transition-colors hover:bg-[#f0e9de] hover:text-[#24211e]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </ToastActionsContext.Provider>
  );
}

/** Stable action callbacks for effects that must not re-run when toasts change. */
export function useToastActions(): ToastActions {
  const context = useContext(ToastActionsContext);
  if (!context) {
    throw new Error("useToastActions must be used within a ToastProvider");
  }
  return context;
}

export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
