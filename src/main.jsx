import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import SystemMessagesProvider from "./components/SystemMessagesProvider.jsx";
import "./firebase.js";
import "./assets/styles/main.scss";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <SystemMessagesProvider>
        <App />
      </SystemMessagesProvider>
    </BrowserRouter>
  </StrictMode>,
);
