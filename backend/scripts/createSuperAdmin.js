
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createSuperAdmin = async () => {
  try {
    // Check required environment variables
    const { SUPERADMIN_USERNAME, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } =
      process.env;

    if (!SUPERADMIN_USERNAME || !SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) {
      throw new Error("Missing Super Admin credentials in .env file");
    }

    if (SUPERADMIN_PASSWORD.length < 12) {
      throw new Error("Super Admin password must contain at least 12 characters");
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    // Check whether Super Admin already exists
    const existingUser = await User.findOne({
      email: SUPERADMIN_EMAIL.toLowerCase(),
    });

    if (existingUser) {
      console.log("An account with this email already exists.");
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(SUPERADMIN_PASSWORD, 10);

    // Create Super Admin
    const superAdmin = await User.create({
      username: SUPERADMIN_USERNAME,
      email: SUPERADMIN_EMAIL,
      password: hashedPassword,
      role: "superadmin",
    });

    console.log("Super Admin created successfully!");
    console.log("Email:", superAdmin.email);
    console.log("Role:", superAdmin.role);
  } catch (error) {
    console.error("Error creating Super Admin:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createSuperAdmin();
