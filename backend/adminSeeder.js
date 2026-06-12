const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected ✅");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log("Admin already exists! ✅");
      console.log("Email:", existingAdmin.email);
      process.exit();
    }

    // Hash password
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Create admin
    const admin = new User({
      name: "Admin",
      email: "admin@smartmedical.com",
      password: hashedPassword,
      role: "admin",
      phone: "9999999999"
    });

    await admin.save();
    console.log("Admin created successfully! ✅");
    console.log("Email: admin@smartmedical.com");
    console.log("Password: admin123");
    process.exit();

  } catch (err) {
    console.log("Error:", err);
    process.exit(1);
  }
};

createAdmin();