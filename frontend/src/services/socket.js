
import { io } from "socket.io-client";

const socket = io("https://admin-login-system.onrender.com", {
  autoConnect: false,
});

export default socket;
