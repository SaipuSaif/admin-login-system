
import { useEffect, useState } from "react";
import socket from "../services/socket";

const useAdminNotifications = (token) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!token) {
      console.error("Socket: Super Admin token is missing");
      return;
    }

    socket.auth = { token };

    const handleNotification = (data) => {
      setNotifications((previous) => {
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

    const handleConnect = () => {
      console.log("Super Admin Socket Connected:", socket.id);
    };

    const handleConnectError = (error) => {
      console.error("Super Admin Socket Error:", error.message);
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("admin-login-notification", handleNotification);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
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
