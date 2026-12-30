import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ToastProvider from "../src/components/ToastProvider.jsx";
import ToastPreview from "./ToastPreview.jsx";
import "../src/assets/styles/main.scss";

createRoot(document.getElementById("root")).render(<StrictMode><ToastProvider><ToastPreview /></ToastProvider></StrictMode>);
