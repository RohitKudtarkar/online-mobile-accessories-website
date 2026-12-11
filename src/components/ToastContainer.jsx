import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  X,
} from "lucide-react";
import { dismissToast } from "../redux/uiSlice";

const modalVariants = {
  success: {
    defaultTitle: "Action Completed",
    icon: CheckCircle2,
    badgeClasses:
      "bg-blue-600 text-white shadow-lg shadow-blue-600/30 dark:bg-blue-500 dark:shadow-blue-500/30",
    buttonClasses:
      "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25 dark:bg-blue-500 dark:hover:bg-blue-600",
  },
  warning: {
    defaultTitle: "Please Check Details",
    icon: AlertTriangle,
    badgeClasses:
      "bg-amber-500 text-white shadow-lg shadow-amber-500/30 dark:bg-amber-500",
    buttonClasses:
      "bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/20 dark:bg-blue-600 dark:hover:bg-blue-700",
  },
  error: {
    defaultTitle: "Please Check Form Fields",
    icon: XCircle,
    badgeClasses:
      "bg-rose-600 text-white shadow-lg shadow-rose-600/30 dark:bg-rose-500",
    buttonClasses:
      "bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/25 dark:bg-rose-500 dark:hover:bg-rose-600",
  },
  info: {
    defaultTitle: "Store Notification",
    icon: Info,
    badgeClasses:
      "bg-slate-900 text-white shadow-lg shadow-slate-900/25 dark:bg-blue-600 dark:shadow-blue-600/30",
    buttonClasses:
      "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25 dark:bg-blue-500 dark:hover:bg-blue-600",
  },
};

export default function ToastContainer() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.ui.toasts);
  const latest = toasts.length > 0 ? toasts[toasts.length - 1] : null;

  useEffect(() => {
    if (!latest) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter") {
        dispatch(dismissToast(latest.id));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [latest, dispatch]);

  if (!latest) return null;

  const variant = modalVariants[latest.type] || modalVariants.info;
  const IconComponent = variant.icon;
  const heading = latest.title || variant.defaultTitle;

  return (
    <div
      aria-live="assertive"
      onClick={() => dispatch(dismissToast(latest.id))}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="centered-popup-title"
        aria-describedby="centered-popup-message"
        onClick={(e) => e.stopPropagation()}
        className="animate-popup-enter relative w-full max-w-[420px] rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 px-7 pt-8 pb-7 text-center shadow-2xl"
      >
        {/* Top-Right Circular Close Button */}
        <button
          type="button"
          onClick={() => dispatch(dismissToast(latest.id))}
          aria-label="Close popup"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Centered Rounded-Square Icon Badge */}
        <div
          className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${variant.badgeClasses}`}
        >
          <IconComponent className="w-7 h-7 stroke-[2.2]" />
        </div>

        {/* Centered Bold Heading */}
        <h2
          id="centered-popup-title"
          className="mt-5 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          {heading}
        </h2>

        {/* Centered Message */}
        <p
          id="centered-popup-message"
          className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
        >
          {latest.message}
        </p>

        {/* Centered Pill OK Button */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => dispatch(dismissToast(latest.id))}
            className={`btn-lift min-w-28 px-8 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide uppercase cursor-pointer ${variant.buttonClasses}`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}