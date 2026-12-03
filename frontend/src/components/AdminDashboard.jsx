
import { useEffect, useState } from "react";

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please login again. Authentication token not found.");
        }

        const response = await fetch(
          "https://admin-login-system.onrender.com/api/auth/profile",
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        setUser(data.user);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");

      await fetch(
        "https://admin-login-system.onrender.com/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  const initials = user?.username
    ? user.username.charAt(0).toUpperCase()
    : "A";

  if (loading) {
    return (
      <div className="admin-dashboard-message">
        Loading Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard-message">
        Error: {error}
        <br />
        <button onClick={handleLogout}>Back to Login</button>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-layout">
      <header className="admin-dashboard-header">
        <div className="admin-brand">
          <h2>
            Admin<span>Panel</span>
          </h2>
          <p>Management System</p>
        </div>

        <div className="admin-header-actions">
          <div className="admin-header-user">
            <div className="admin-header-avatar">{initials}</div>
            <div>
              <strong>{user?.username}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button
            className="admin-logout-button"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>
        </div>
      </header>

      <main className="admin-dashboard-main">
        <div className="admin-dashboard-welcome">
          <div>
            <p className="admin-dashboard-eyebrow">
              ADMINISTRATION
            </p>
            <h1>Welcome, {user?.username}!</h1>
            <p>
              Manage your account and view your profile details.
            </p>
          </div>

          <div className="admin-welcome-icon">♙</div>
        </div>

        <section className="admin-profile-section">
          <div className="admin-profile-heading">
            <div>
              <h2>My Profile</h2>
              <p>Your account information</p>
            </div>

            <span className="admin-status-badge">
              ● Active
            </span>
          </div>

          <div className="admin-profile-card">
            <div className="admin-profile-avatar">{initials}</div>

            <div className="admin-profile-details">
              <h3>{user?.username}</h3>
              <p>{user?.email}</p>
              <span className="admin-role-badge">
                Administrator
              </span>
            </div>
          </div>

          <div className="admin-profile-info">
            <div>
              <span>Username</span>
              <strong>{user?.username}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{user?.email}</strong>
            </div>

            <div>
              <span>Account Role</span>
              <strong>{user?.role}</strong>
            </div>

            <div>
              <span>Account Status</span>
              <strong className="admin-active-text">
                Active
              </strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
