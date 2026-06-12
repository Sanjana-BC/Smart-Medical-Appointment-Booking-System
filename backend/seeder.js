const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Doctor = require("./models/Doctor");
const doctors = require("./data/doctors.json");

dotenv.config();

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected ✅");

    // Clear existing doctors
    await Doctor.deleteMany();
    console.log("Existing doctors cleared 🗑️");

    // Insert new doctors
    await Doctor.insertMany(doctors);
    console.log("Doctors inserted successfully ✅");

    process.exit();
  } catch (err) {
    console.log("Error:", err);
    process.exit(1);
  }
};

seedDoctors();