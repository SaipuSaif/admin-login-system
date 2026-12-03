
const express = require("express");
const cors = require("cors");
const http = require("http");
const session = require("express-session");
const MongoStore =
  require("connect-mongo").default || require("connect-mongo");

require("dotenv").config();

const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const socketAuthMiddleware = require("./middleware/socketAuthMiddleware");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

const allowedOrigins = [
  "http://localhost:5173",
  "https://frontend-beige-ten-72.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

// Trust the hosting platform's reverse proxy in production
if (isProduction) {
  app.set("trust proxy", 1);
}

// Socket.IO
// Socket.IO
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.set("io", io);

// CORS
app.use(cors(corsOptions));

app.use(express.json());

// MongoDB session configuration
app.use(
  session({
    name: "admin.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
      ttl: 24 * 60 * 60,
    }),

    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// Test route
app.get("/", (req, res) => {
  res.send("Admin Login System Backend is Running!");
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);

// Socket.IO authentication
io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  socket.join("superadmins");

  console.log(
    `Super Admin connected to notifications: ${socket.user.email}`
  );

  socket.on("disconnect", () => {
    console.log("Super Admin disconnected:", socket.id);
  });
});

// Start server
const startServer = async () => {
  if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from environment variables");
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from environment variables");
  }

  await connectDB();

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Socket.IO is ready!");
    console.log(`Environment: ${isProduction ? "Production" : "Development"}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
