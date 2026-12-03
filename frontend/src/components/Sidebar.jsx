
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

function Sidebar() {
  const [theme, setTheme] = useState(
    localStorage.getItem("admin-theme") || "light"
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Apply theme across the application
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("admin-theme", theme);
  }, [theme]);

  // Keep theme synchronized if changed elsewhere
  useEffect(() => {
    const syncTheme = () => {
      setTheme(localStorage.getItem("admin-theme") || "light");
    };

    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  // Close mobile sidebar after navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    setTheme((previous) => {
      const next = previous === "light" ? "dark" : "light";
      localStorage.setItem("admin-theme", next);
      return next;
    });
  };

  const linkStyle = ({ isActive }) => ({
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 14px",
    marginBottom: "7px",
    borderRadius: "9px",
    textDecoration: "none",
    color: isActive ? "#ffffff" : "#cbd5e1",
    background: isActive ? "#334155" : "transparent",
    fontSize: "14px",
    fontWeight: isActive ? "600" : "400",
    transition: "all 0.2s ease",
  });

  // Logout using server-side session
  const handleLogout = async () => {
    try {
      await fetch(
        "https://admin-login-system.onrender.com/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Redirect using React Router without reloading the page
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`app-sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <h2>
            Admin<span>Panel</span>
          </h2>
          <p>Management System</p>
        </div>

        <p className="sidebar-menu-label">MAIN MENU</p>

        <nav className="sidebar-navigation">
          <NavLink to="/dashboard" style={linkStyle} end>
            <span>▦</span>
            Dashboard
          </NavLink>

          <NavLink to="/manage-admins" style={linkStyle}>
            <span>♙</span>
            Manage Admins
          </NavLink>

          <a
            href="/dashboard#notifications"
            style={linkStyle({ isActive: false })}
            onClick={() => setMobileOpen(false)}
          >
            <span>♧</span>
            Notifications
          </a>
        </nav>

        <div className="sidebar-bottom-actions">
          <button
            onClick={toggleTheme}
            className="sidebar-action-button"
          >
            {theme === "light" ? "☾  Dark Mode" : "☀  Light Mode"}
          </button>

          <button
            onClick={handleLogout}
            className="sidebar-logout-button"
          >
            ↪ Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
