
import useAdminNotifications from "./hooks/useAdminNotifications";

function NotificationTest() {
  const token = localStorage.getItem("token");

  const { notifications, clearNotifications } =
    useAdminNotifications(token);

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h2>Super Admin Dashboard</h2>

      <h3>
        Admin Login Notifications ({notifications.length})
      </h3>

      <button
        onClick={clearNotifications}
        disabled={notifications.length === 0}
      >
        Clear All
      </button>

      {notifications.length === 0 ? (
        <p>No new notifications.</p>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification.id}
            style={{
              padding: "15px",
              marginTop: "10px",
              border: "1px solid #ddd",
              borderRadius: "8px",
            }}
          >
            <p>{notification.message}</p>
            <small>
              {notification.time.toLocaleString()}
            </small>
          </div>
        ))
      )}
    </div>
  );
}

export default NotificationTest;
