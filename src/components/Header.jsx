import { useEffect, useState } from "react";
import beeLogo from "../assets/images/bee.svg";
import moon from "../assets/illustrations/moon.svg";
import sun from "../assets/illustrations/sun.svg";
import { registrationDialogId } from "../vars";
import { useAuth } from "../hooks/useAuth.js";
import Button from "./ui/Button.jsx";

export default function Header({ onSignInClick }) {
  const { user, logOut } = useAuth();

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }

  return (
    <header>
      <a href="/" className="logo" aria-label="VocaBee Startseite">
        <img src={beeLogo} alt="" width="22" height="22" />
        <span>VocaBee</span>
      </a>

      <nav aria-label="Hauptnavigation">
        <a href="#">Sprachen</a>
        <a href="#">Kurse</a>
        <Button
          variant="ghost"
          iconOnly
          icon={<img src={theme === "light" ? moon : sun} alt="" />}
          onClick={toggleTheme}
          aria-label="Modus wechseln"
          aria-pressed={theme === "dark"}
        />

        {user ? (
          <>
            <span className="user-info">
              <span aria-hidden="true">👤 </span>
              <span>{user.displayName || user.email}</span>
            </span>

            <Button variant="secondary" onClick={logOut}>
              Abmelden
            </Button>
          </>
        ) : (
          <Button
            variant="primary"
            commandfor={registrationDialogId}
            command="show-modal"
            onClick={onSignInClick}
          >
            Anmelden
          </Button>
        )}
      </nav>
    </header>
  );
}
