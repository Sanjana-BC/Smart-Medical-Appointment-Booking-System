const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// BOOK APPOINTMENT
router.post("/book", async (req, res) => {
  try {
    const { patientId, doctorId, date, time, symptoms } = req.body;

    // Check slot conflict
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: date,
      time: time,
      status: { $ne: "cancelled" }
    });

    if (existingAppointment) {
      return res.status(400).json({ 
        message: "This slot is already booked! Please choose another time." 
      });
    }

    // Create appointment
    const appointment = new Appointment({
      patient: patientId,
      doctor: doctorId,
      date,
      time,
      symptoms
    });

    await appointment.save();
    res.status(201).json({ 
      message: "Appointment booked successfully!", 
      appointment 
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL APPOINTMENTS OF A PATIENT
router.get("/patient/:patientId", async (req, res) => {
  try {
    const appointments = await Appointment.find({ 
      patient: req.params.patientId 
    }).populate("doctor", "name specialization phone");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL APPOINTMENTS OF A DOCTOR
router.get("/doctor/:doctorId", async (req, res) => {
  try {
    const appointments = await Appointment.find({ 
      doctor: req.params.doctorId 
    }).populate("patient", "name email phone");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CANCEL APPOINTMENT
router.put("/cancel/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: "cancelled" },
      { new: true }
    );
    res.json({ message: "Appointment cancelled successfully!", appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SYMPTOM BASED DOCTOR SUGGESTION
router.get("/suggest/:symptom", async (req, res) => {
  try {
    const symptom = req.params.symptom.toLowerCase();
const doctors = await Doctor.find({
  symptoms: { $regex: symptom, $options: "i" }
});

    if (doctors.length === 0) {
      return res.status(404).json({ 
        message: "No doctors found for this symptom" 
      });
    }

    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL APPOINTMENTS (Admin)
router.get("/all", async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE APPOINTMENT STATUS (Admin)
router.put("/status/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json({ message: "Status updated!", appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// DELETE APPOINTMENT (Admin)
router.delete("/delete/:id", async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: "Appointment deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// GET BOOKED SLOTS FOR A DOCTOR ON A DATE
router.get("/booked-slots/:doctorId/:date", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctor: req.params.doctorId,
      date: req.params.date,
      status: { $ne: "cancelled" }
    });
    const bookedSlots = appointments.map(apt => apt.time);
    res.json({ bookedSlots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;