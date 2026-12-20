import { useEffect, useState } from "react";
import moon from "../assets/illustrations/moon.svg";
import sun from "../assets/illustrations/sun.svg";
import Button from "./ui/Button.jsx";

function initialTheme() {
  try {
    const savedTheme = globalThis.localStorage?.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch {
    // Keep the control usable when browser storage is unavailable.
  }

  const currentTheme = globalThis.document?.documentElement?.dataset.theme;
  if (currentTheme === "light" || currentTheme === "dark") return currentTheme;

  return globalThis.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

export default function ThemeToggle({ className = "" }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      globalThis.localStorage?.setItem("theme", theme);
    } catch {
      // Applying the theme does not depend on saving the preference.
    }
  }, [theme]);

  return (
    <Button
      variant="plain"
      className={["theme-toggle", className].filter(Boolean).join(" ")}
      iconOnly
      icon={<img src={theme === "light" ? moon : sun} alt="" />}
      onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
      aria-label="Dunkler Modus"
      role="switch"
      aria-checked={theme === "dark"}
    />
  );
}
