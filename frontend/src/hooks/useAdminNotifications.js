
import { useEffect, useState } from "react";
import socket from "../services/socket";

const useAdminNotifications = (token) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!token) return;

    socket.auth = { token };

    const handleNotification = (data) => {
      setNotifications((previous) => {
        // Avoid duplicate notifications
        if (previous.some((item) => item.id === data.id)) {
          return previous;
        }

        return [
          {
            id: data.id,
            message: data.message,
            time: new Date(data.loginTime),
          },
          ...previous,
        ];
      });
    };

    socket.on("admin-login-notification", handleNotification);
    socket.connect();

    return () => {
      socket.off("admin-login-notification", handleNotification);
      socket.disconnect();
    };
  }, [token]);

  const clearNotifications = () => {
    setNotifications([]);
  };

  return { notifications, clearNotifications };
};

export default useAdminNotifications;
