import { useContext } from "react";
import { ToastContext } from "../context/ToastContext.js";

export default function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast requires a ToastProvider.");
  return context;
}
