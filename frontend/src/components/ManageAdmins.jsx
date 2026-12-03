
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";

function ManageAdmins() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Get JWT token
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  // Fetch all Admins
  const fetchAdmins = async () => {
    try {
      setError("");

      const response = await fetch(
        "https://admin-login-system.onrender.com/api/auth/admins",
        {
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch Admins");
      }

      setAdmins(data.admins || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Create Admin
  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await fetch(
        "https://admin-login-system.onrender.com/api/auth/create-admin",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
          body: JSON.stringify({
            username,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create Admin");
      }

      setUsername("");
      setEmail("");
      setPassword("");

      await fetchAdmins();

      alert("Admin account created successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setCreating(false);
    }
  };

  // Delete Admin
  const handleDelete = async (adminId) => {
    if (!window.confirm("Are you sure you want to delete this Admin?")) {
      return;
    }

    try {
      const response = await fetch(
        `https://admin-login-system.onrender.com/api/auth/admins/${adminId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete Admin");
      }

      setAdmins((previous) =>
        previous.filter((admin) => admin._id !== adminId)
      );

      alert("Admin deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const filteredAdmins = admins.filter((admin) =>
    `${admin.username} ${admin.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <h2>Admin Management System</h2>
            <p>Super Admin Workspace</p>
          </div>

          <div className="dashboard-profile">
            <div className="profile-avatar">S</div>
            <div>
              <strong>Super Admin</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <main className="dashboard-main">
          <div className="dashboard-welcome">
            <p className="dashboard-eyebrow">USER MANAGEMENT</p>
            <h1>Manage Admins</h1>
            <p>View, create and manage administrator accounts.</p>
          </div>

          {/* STATISTICS */}
          <div className="admin-summary-card">
            <div>
              <p>Total Admin Accounts</p>
              <h2>{admins.length}</h2>
              <span>Registered administrators</span>
            </div>
            <div className="stat-icon">♙</div>
          </div>

          {/* CREATE ADMIN FORM */}
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>Create New Admin</h2>
                <p>Add a new administrator to your system.</p>
              </div>
            </div>

            <form
              className="admin-create-form"
              onSubmit={handleCreateAdmin}
            >
              <div className="admin-form-field">
                <label>Username</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="admin-form-field">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="admin-form-field">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <button
                type="submit"
                className="create-admin-button"
                disabled={creating}
              >
                {creating ? "Creating..." : "+ Create Admin"}
              </button>
            </form>
          </section>

          {/* ADMIN TABLE */}
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>All Administrators</h2>
                <p>Manage existing administrator accounts.</p>
              </div>
            </div>

            <div className="admin-search-wrapper">
              <input
                type="search"
                placeholder="Search by username or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="admin-search"
              />
            </div>

            {loading ? (
              <p className="notification-empty">
                Loading administrators...
              </p>
            ) : error ? (
              <p className="admin-error">{error}</p>
            ) : filteredAdmins.length === 0 ? (
              <div className="notification-empty">
                <strong>No Admin accounts found</strong>
                <p>Try another search or create a new Admin.</p>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ADMINISTRATOR</th>
                      <th>EMAIL ADDRESS</th>
                      <th>ROLE</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAdmins.map((admin) => (
                      <tr key={admin._id}>
                        <td>
                          <div className="admin-name-cell">
                            <div className="admin-avatar">
                              {admin.username?.charAt(0).toUpperCase()}
                            </div>
                            <strong>{admin.username}</strong>
                          </div>
                        </td>

                        <td>{admin.email}</td>

                        <td>
                          <span className="admin-role-badge">
                            {admin.role}
                          </span>
                        </td>

                        <td>
                          <button
                            className="delete-admin-button"
                            onClick={() => handleDelete(admin._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default ManageAdmins;
