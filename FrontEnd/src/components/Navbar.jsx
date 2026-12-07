import "./Navbar.css";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logoAlb from "../assets/logo_IT_alb.png";

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  function getNavLinkClass({ isActive }) {
    if (isActive) {
      return "navbar-link active";
    }
    return "navbar-link";
  }

  function handleLogoutClick() {
    onLogout();
    navigate("/");
  }

  let authControls;
  if (user) {
    authControls = (
      <>
        <NavLink to="/profile" className={getNavLinkClass}>
          Profile
        </NavLink>
        <button
          type="button"
          className="navbar-button"
          onClick={handleLogoutClick}
        >
          Logout
        </button>
      </>
    );
  } else {
    authControls = (
      <>
        <NavLink to="/login" className={getNavLinkClass}>
          Login
        </NavLink>
        <NavLink to="/register" className={getNavLinkClass}>
          Register
        </NavLink>
      </>
    );
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-brand-text">Vlog</span>
        <img src={logoAlb} alt="Logo IT" className="navbar-logo" />
      </Link>

      <nav className="navbar-links" aria-label="Main navigation">
        <NavLink to="/vlogs" className={getNavLinkClass}>
          Vlogs
        </NavLink>
        {authControls}
      </nav>
    </header>
  );
}
