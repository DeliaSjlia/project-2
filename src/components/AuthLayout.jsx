import bannerImage from "../assets/images/login-banner.png";
import ThemeToggle from "./ThemeToggle.jsx";

export default function AuthLayout({ children }) {
  return (
    <section className="auth-page">
      <div className="auth-banner">
        <img
          className="auth-banner__image"
          src={bannerImage}
          alt=""
          aria-hidden="true"
          width="1983"
          height="793"
          fetchPriority="high"
        />
        <p className="auth-banner__title">VocaBee</p>
        <ThemeToggle className="auth-banner__theme-toggle" />
      </div>
      {children}
    </section>
  );
}
