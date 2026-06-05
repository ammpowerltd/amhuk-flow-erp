import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: number;
  type: ToastType;
  message: string;
  title?: string;
}

interface ToastCtxValue {
  show: (message: string, type?: ToastType, title?: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

const ToastCtx = createContext<ToastCtxValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (message: string, type: ToastType = "success", title?: string) => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, type, message, title }]);
      setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id));
      }, 4500);
    },
    [],
  );

  const success = useCallback(
    (m: string, t?: string) => show(m, "success", t),
    [show],
  );
  const error = useCallback(
    (m: string, t?: string) => show(m, "error", t),
    [show],
  );
  const info = useCallback((m: string, t?: string) => show(m, "info", t), [show]);

  return (
    <ToastCtx.Provider value={{ show, success, error, info }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-4 sm:right-4 sm:top-auto sm:items-end sm:px-0">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const styles = {
    success: {
      bar: "bg-emerald-500",
      icon: <CheckCircle2 size={20} className="text-emerald-600" />,
      bg: "bg-white border-emerald-200",
    },
    error: {
      bar: "bg-rose-500",
      icon: <AlertCircle size={20} className="text-rose-600" />,
      bg: "bg-white border-rose-200",
    },
    info: {
      bar: "bg-sky-500",
      icon: <Info size={20} className="text-sky-600" />,
      bg: "bg-white border-sky-200",
    },
    warning: {
      bar: "bg-amber-500",
      icon: <AlertCircle size={20} className="text-amber-600" />,
      bg: "bg-white border-amber-200",
    },
  } as const;
  const s = styles[toast.type];

  return (
    <div
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border ${s.bg} pl-0 pr-3 py-3 shadow-lg transition-all duration-300 ${
        show ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
      }`}
      role="status"
    >
      <div className={`w-1 self-stretch ${s.bar}`} />
      <div className="mt-0.5">{s.icon}</div>
      <div className="flex-1 pt-0.5">
        {toast.title && (
          <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
        )}
        <p className="text-sm text-slate-700">{toast.message}</p>
      </div>
      <button
        onClick={onClose}
        className="mt-0.5 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
