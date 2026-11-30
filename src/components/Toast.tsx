import { useEffect } from "react";
import { useToastStore } from "../store/toast.store";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

const Toast = () => {
  const { toast, clearToast } = useToastStore();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        clearToast();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [toast, clearToast]);

  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-sm max-w-md w-auto transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${
        isSuccess
          ? "bg-white border-green-200 text-green-900 shadow-green-100/50"
          : "bg-white border-red-200 text-red-900 shadow-red-100/50"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
      ) : (
        <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
      )}
      <span className="font-medium text-slate-800 leading-snug">{toast.message}</span>
      <button
        onClick={clearToast}
        className="ml-auto text-slate-400 hover:text-slate-600 p-0.5 rounded-lg"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
