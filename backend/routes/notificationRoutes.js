
const express = require("express");
const Notification = require("../models/Notification");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// GET ALL NOTIFICATIONS
router.get(
  "/",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      const notifications = await Notification.find()
        .populate("admin", "username email")
        .sort({ createdAt: -1 });

      res.status(200).json({ notifications });
    } catch (error) {
      console.error("Fetch notifications error:", error.message);
      res.status(500).json({
        message: "Failed to fetch notifications",
      });
    }
  }
);

// MARK ALL NOTIFICATIONS AS READ
router.patch(
  "/read-all",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      await Notification.updateMany(
        { isRead: false },
        { isRead: true }
      );

      res.status(200).json({
        message: "All notifications marked as read",
      });
    } catch (error) {
      console.error("Mark notifications error:", error.message);
      res.status(500).json({
        message: "Failed to update notifications",
      });
    }
  }
);

// CLEAR ALL NOTIFICATIONS
router.delete(
  "/clear-all",
  protect,
  authorizeRoles("superadmin"),
  async (req, res) => {
    try {
      await Notification.deleteMany({});

      res.status(200).json({
        message: "All notifications cleared",
      });
    } catch (error) {
      console.error("Clear notifications error:", error.message);
      res.status(500).json({
        message: "Failed to clear notifications",
      });
    }
  }
);

module.exports = router;
