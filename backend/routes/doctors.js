const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");

// ADD DOCTOR
router.post("/add", async (req, res) => {
  try {
    const { name, email, specialization, experience, phone, symptoms } = req.body;
    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: "Doctor already exists" });
    }
    const doctor = new Doctor({
      name, email, specialization, experience, phone, symptoms
    });
    await doctor.save();
    res.status(201).json({ message: "Doctor added successfully", doctor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL DOCTORS
router.get("/all", async (req, res) => {
  try {
    const doctors = await Doctor.find();
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET DOCTORS BY SYMPTOM SUGGESTION (keep this before /symptom/:symptom)
router.get("/suggest/:symptom", async (req, res) => {
  try {
    const symptom = req.params.symptom.toLowerCase();
    const doctors = await Doctor.find({
      symptoms: { $regex: symptom, $options: "i" }
    });
    if (doctors.length === 0) {
      return res.status(404).json({ message: "No doctors found for this symptom" });
    }
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET DOCTOR BY SYMPTOM
router.get("/symptom/:symptom", async (req, res) => {
  try {
    const doctors = await Doctor.find({
      symptoms: { $regex: req.params.symptom, $options: "i" }
    });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;