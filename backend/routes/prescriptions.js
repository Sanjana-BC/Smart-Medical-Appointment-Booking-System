const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const Prescription = require("../models/Prescription");

// Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    if (extname) {
      return cb(null, true);
    }
    cb(new Error("Only images and PDFs are allowed!"));
  }
});

// UPLOAD PRESCRIPTION (Admin/Doctor)
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { patientId, doctorId, appointmentId, notes } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    const prescription = new Prescription({
      patient: patientId,
      doctor: doctorId,
      appointment: appointmentId,
      fileName: req.file.originalname,
      filePath: req.file.path,
      notes
    });

    await prescription.save();
    res.status(201).json({
      message: "Prescription uploaded successfully!",
      prescription
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL PRESCRIPTIONS OF A PATIENT
router.get("/patient/:patientId", async (req, res) => {
  try {
    const prescriptions = await Prescription.find({
      patient: req.params.patientId
    })
      .populate("doctor", "name specialization")
      .populate("appointment", "date time");
    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL PRESCRIPTIONS (Admin)
router.get("/all", async (req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .populate("patient", "name email")
      .populate("doctor", "name specialization")
      .populate("appointment", "date time");
    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;