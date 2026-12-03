
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({
        message: "Access denied. Please login first.",
      });
    }

    const user = await User.findById(req.session.userId).select("-password");

    if (!user) {
      req.session.destroy(() => {});

      return res.status(401).json({
        message: "User not found. Please login again.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(500).json({
      message: "Authentication failed.",
    });
  }
};

module.exports = protect;
