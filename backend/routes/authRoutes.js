
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Notification = require("../models/Notification");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// =====================================
// REGISTER ADMIN - SUPER ADMIN ONLY
// =====================================
router.post(
  "/register",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      const { username, email, password } = req.body;

      if (!username || !email || !password) {
        return res.status(400).json({
          message: "Please provide username, email and password",
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          message: "Password must contain at least 8 characters",
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already registered",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await User.create({
        username,
        email: normalizedEmail,
        password: hashedPassword,
        role: "admin",
      });

      return res.status(201).json({
        message: "Admin registered successfully",
        user: {
          id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
        },
      });
    } catch (error) {
      console.error("Registration error:", error.message);

      return res.status(500).json({
        message: "Registration failed",
      });
    }
  }
);



// =====================================
// LOGIN ADMIN / SUPER ADMIN
// =====================================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Create a new session
    req.session.regenerate((err) => {
      if (err) {
        console.error("Session regeneration error:", err);

        return res.status(500).json({
          message: "Session creation failed",
        });
      }

      req.session.userId = user._id.toString();

      // Generate JWT for Socket.IO
      const token = jwt.sign(
        {
          id: user._id,
          role: user.role,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d",
        }
      );

      // Save session in MongoDB
      req.session.save(async (saveError) => {
        if (saveError) {
          console.error("Session save error:", saveError);

          return res.status(500).json({
            message: "Failed to save login session",
          });
        }

        // Save Admin login notification in MongoDB
        if (user.role === "admin") {
          try {
            const notification = await Notification.create({
              message: `${user.username} has logged in`,
              admin: user._id,
            });

            console.log(
              `Notification saved in MongoDB: ${user.email}`
            );

            // Send real-time notification through Socket.IO
            const io = req.app.get("io");

            if (io) {
              io.to("superadmins").emit(
                "admin-login-notification",
                {
                  id: notification._id,
                  message: notification.message,
                  admin: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                  },
                  loginTime: notification.createdAt,
                }
              );
            }
          } catch (notificationError) {
            console.error(
              "Notification save error:",
              notificationError.message
            );
          }
        }

        return res.status(200).json({
          message: "Login successful",
          token,
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
          },
        });
      });
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Login failed",
    });
  }
});


// =====================================
// LOGOUT
// =====================================
router.post("/logout", protect, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);

      return res.status(500).json({
        message: "Logout failed",
      });
    }

    res.clearCookie("admin.sid", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "Logout successful",
    });
  });
});

// =====================================
// GET LOGGED-IN USER PROFILE
// =====================================
router.get("/profile", protect, (req, res) => {
  return res.status(200).json({
    message: "Authentication successful!",
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// =====================================
// SUPER ADMIN ONLY TEST ROUTE
// =====================================
router.get(
  "/superadmin-test",
  protect,
  authorizeRoles("superadmin"),
  (req, res) => {
    return res.status(200).json({
      message: "Welcome, Super Admin!",
    });
  }
);

// =====================================
// SUPER ADMIN - GET ALL ADMINS
// =====================================
router.get(
  "/admins",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      const admins = await User.find({ role: "admin" })
        .select("-password")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        message: "Admins fetched successfully",
        count: admins.length,
        admins,
      });
    } catch (error) {
      console.error("Fetch Admins error:", error.message);

      return res.status(500).json({
        message: "Failed to fetch Admins",
      });
    }
  }
);

// =====================================
// SUPER ADMIN - DELETE ADMIN
// =====================================
router.delete(
  "/admins/:id",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      const admin = await User.findOneAndDelete({
        _id: req.params.id,
        role: "admin",
      });

      if (!admin) {
        return res.status(404).json({
          message: "Admin not found",
        });
      }

      return res.status(200).json({
        message: "Admin deleted successfully",
      });
    } catch (error) {
      console.error("Delete Admin error:", error.message);

      return res.status(500).json({
        message: "Failed to delete Admin",
      });
    }
  }
);

// =====================================
// SUPER ADMIN - CREATE ADMIN
// =====================================
router.post(
  "/create-admin",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      const { username, email, password } = req.body;

      if (!username || !email || !password) {
        return res.status(400).json({
          message: "Please provide username, email and password",
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          message: "Password must contain at least 8 characters",
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already registered",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newAdmin = await User.create({
        username,
        email: normalizedEmail,
        password: hashedPassword,
        role: "admin",
      });

      return res.status(201).json({
        message: "Admin account created successfully",
        admin: {
          id: newAdmin._id,
          username: newAdmin.username,
          email: newAdmin.email,
          role: newAdmin.role,
        },
      });
    } catch (error) {
      console.error("Create Admin error:", error.message);

      return res.status(500).json({
        message: "Failed to create Admin account",
      });
    }
  }
);

module.exports = router;
