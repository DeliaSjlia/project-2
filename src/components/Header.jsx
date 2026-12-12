import { useEffect, useState } from "react";
import beeLogo from "../assets/images/bee.svg";
import moon from "../assets/illustrations/moon.svg";
import sun from "../assets/illustrations/sun.svg";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import Button from "./ui/Button.jsx";

export default function Header() {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();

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

  async function handleLogOut() {
    await logOut();
    navigate("/");
  }

  function toggleTheme() {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }

  return (
    <header>
      <Link to="/" className="logo" aria-label="VocaBee Startseite">
        <img src={beeLogo} alt="" width="22" height="22" />
        <span>VocaBee</span>
      </Link>

      <nav aria-label="Hauptnavigation">
        <a href="#">Sprachen</a>
        <a href="#">Kurse</a>
        <Button
          variant="plain"
          className="theme-toggle"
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

            <Button variant="ghost" onClick={handleLogOut}>
              Abmelden
            </Button>
          </>
        ) : (
          <Link to="/login" className="btn btn-filled btn--md">
            <span className="btn__label">Anmelden</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
