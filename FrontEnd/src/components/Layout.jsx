import "./Layout.css";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import testoasaBg from "../assets/testoasa.png";

export default function Layout({ user, onLogout }) {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  return (
    <div className="layout-shell">
      <div className="layout-bg" aria-hidden="true">
        {!isHomePage && (
          <img
            src={testoasaBg}
            alt=""
            className="layout-bg-decoration"
          />
        )}
      </div>

      <Navbar user={user} onLogout={onLogout} />

      <main className="layout-content">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
