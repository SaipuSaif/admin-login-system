
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import useAdminNotifications from "../hooks/useAdminNotifications";

function SuperAdminDashboard() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [adminsCount, setAdminsCount] = useState(0);
  const [savedNotifications, setSavedNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notificationError, setNotificationError] = useState("");
  const [adminCountError, setAdminCountError] = useState("");

  // Always retrieve the latest JWT token
  const getAuthHeaders = () => {
    const currentToken = localStorage.getItem("token");

    return currentToken
      ? { Authorization: `Bearer ${currentToken}` }
      : {};
  };

  const { notifications, clearNotifications } =
    useAdminNotifications(token);

  // Fetch total Admin count
  useEffect(() => {
    const fetchAdminCount = async () => {
      try {
        setAdminCountError("");

        const response = await fetch(
          "https://admin-login-system.onrender.com/api/auth/admins",
          {
            credentials: "include",
            headers: getAuthHeaders(),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.error("ADMIN COUNT API ERROR:", response.status, data);
          throw new Error(data.message || "Failed to fetch Admin count");
        }

        console.log("ADMIN COUNT SUCCESS:", data);
        setAdminsCount(data.count ?? 0);
      } catch (error) {
        console.error("Failed to fetch Admin count:", error);
        setAdminCountError(error.message);
      }
    };

    fetchAdminCount();
  }, []);

  // Fetch saved notifications
  const fetchNotifications = async () => {
    try {
      setNotificationError("");

      const response = await fetch(
        "https://admin-login-system.onrender.com/api/notifications",
        {
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("NOTIFICATION API ERROR:", response.status, data);
        throw new Error(data.message || "Failed to fetch notifications");
      }

      console.log("NOTIFICATION API SUCCESS:", data);
      setSavedNotifications(data.notifications || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setNotificationError(error.message);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Combine notifications without duplicates
  const allNotifications = [
    ...notifications.map((item) => ({
      id: item.id,
      message: item.message,
      createdAt: item.time,
      isRead: false,
    })),
    ...savedNotifications.map((item) => ({
      id: item._id,
      message: item.message,
      createdAt: item.createdAt,
      isRead: item.isRead,
    })),
  ].filter(
    (item, index, array) =>
      array.findIndex(
        (notification) => notification.id === item.id
      ) === index
  );

  const unreadCount = allNotifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      const response = await fetch(
        "https://admin-login-system.onrender.com/api/notifications/read-all",
        {
          method: "PATCH",
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to mark notifications as read"
        );
      }

      clearNotifications();
      await fetchNotifications();
    } catch (error) {
      alert(error.message);
    }
  };

  // Clear all notifications
  const handleClearAll = async () => {
    if (!window.confirm("Are you sure you want to clear all notifications?")) {
      return;
    }

    try {
      const response = await fetch(
        "https://admin-login-system.onrender.com/api/notifications/clear-all",
        {
          method: "DELETE",
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to clear notifications");
      }

      setSavedNotifications([]);
      clearNotifications();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-content">
        {/* TOP HEADER */}
        <header className="dashboard-topbar">
          <div>
            <h2>Admin Management System</h2>
            <p>Super Admin Workspace</p>
          </div>

          <div className="dashboard-profile">
            <div className="profile-avatar">S</div>
            <div>
              <strong>{user?.username || "Super Admin"}</strong>
              <span>Super Administrator</span>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="dashboard-main">
          <div className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">OVERVIEW</p>
              <h1>Welcome back, {user?.username || "Super Admin"}!</h1>
              <p>Here's what's happening in your management system.</p>
            </div>
          </div>

          {/* STATISTICS */}
          <section className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-card-top">
                <div>
                  <p>Total Admins</p>
                  <h2>{adminsCount}</h2>
                </div>
                <div className="stat-icon">♙</div>
              </div>

              <span>
                {adminCountError
                  ? adminCountError
                  : "Registered Admin accounts"}
              </span>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div>
                  <p>Unread Notifications</p>
                  <h2>{unreadCount}</h2>
                </div>
                <div className="stat-icon notification-icon">♧</div>
              </div>

              <span>Admin login activity</span>
            </div>
          </section>

          {/* QUICK ACTION */}
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Manage your administrator accounts.</p>
              </div>
            </div>

            <Link to="/manage-admins" className="dashboard-action">
              <span className="action-icon">♙</span>
              <span>
                <strong>Manage Admins</strong>
                <small>Create, view and manage Admin accounts</small>
              </span>
              <span className="action-arrow">→</span>
            </Link>
          </section>

          {/* NOTIFICATIONS */}
          <section className="dashboard-section" id="notifications">
            <div className="section-heading notification-heading">
              <div>
                <h2>Admin Login Activity</h2>
                <p>Recent login notifications from your Admins.</p>
              </div>

              <span className="notification-count">
                {allNotifications.length} Total
              </span>
            </div>

            <div className="notification-toolbar">
              <div className="unread-label">
                <span className="unread-dot"></span>
                {unreadCount} unread notifications
              </div>

              <div className="notification-actions">
                <button
                  className="secondary-button"
                  onClick={handleMarkAllRead}
                  disabled={unreadCount === 0}
                >
                  Mark all as read
                </button>

                <button
                  className="danger-button"
                  onClick={handleClearAll}
                  disabled={allNotifications.length === 0}
                >
                  Clear all
                </button>
              </div>
            </div>

            <div className="notification-list">
              {loadingNotifications ? (
                <p className="notification-empty">
                  Loading notifications...
                </p>
              ) : notificationError ? (
                <p className="notification-empty">
                  {notificationError}
                </p>
              ) : allNotifications.length === 0 ? (
                <div className="notification-empty">
                  <div className="empty-icon">♧</div>
                  <strong>No notifications yet</strong>
                  <p>Admin login activity will appear here.</p>
                </div>
              ) : (
                allNotifications.map((notification) => (
                  <div className="notification-item" key={notification.id}>
                    <div className="notification-item-icon">♙</div>

                    <div className="notification-item-content">
                      <strong>{notification.message}</strong>
                      <span>
                        {new Date(notification.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <span
                      className={
                        notification.isRead
                          ? "status-badge read-status"
                          : "status-badge unread-status"
                      }
                    >
                      {notification.isRead ? "Read" : "Unread"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default SuperAdminDashboard;
