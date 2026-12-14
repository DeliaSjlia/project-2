import beeLogo from "../assets/images/bee.svg";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import Button from "./ui/Button.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header() {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogOut() {
    await logOut();
    navigate("/");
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
        <ThemeToggle />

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
