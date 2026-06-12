import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import HospitalLocation from "../components/HospitalLocation";

const ALL_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "02:00 PM",
  "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM",
  "04:30 PM", "05:00 PM"
];

const BookAppointment = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const doctor = location.state?.doctor;

  const [form, setForm] = useState({
    date: "",
    time: "",
    symptoms: "",
  });

  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    if (form.date && doctor) {
      fetchBookedSlots();
    }
  }, [form.date]);

  const fetchBookedSlots = async () => {
    setLoadingSlots(true);
    try {
      const res = await axios.get(
        `/appointments/booked-slots/${doctor._id}/${form.date}`
      );
      setBookedSlots(res.data.bookedSlots);
    } catch (err) {
      console.log(err);
    }
    setLoadingSlots(false);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSlotSelect = (slot) => {
    if (bookedSlots.includes(slot)) return;
    setForm({ ...form, time: slot });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.time) {
      toast.error("Please select a time slot!");
      return;
    }
    try {
      await axios.post("/appointments/book", {
        patientId: user.id,
        doctorId: doctor._id,
        date: form.date,
        time: form.time,
        symptoms: form.symptoms,
      });
      toast.success("Appointment booked successfully!");
      setBookingSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed!");
    }
  };

  const availableSlots = ALL_SLOTS.filter(slot => !bookedSlots.includes(slot));
  const totalSlots = ALL_SLOTS.length;
  const bookedCount = bookedSlots.length;
  const availableCount = availableSlots.length;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>📅 Book Appointment</h2>

        {/* Doctor Info */}
        <div style={styles.doctorInfo}>
          <h3 style={{ margin: 0 }}>{doctor?.name}</h3>
          <p style={{ margin: 0, color: "#4299e1" }}>
            {doctor?.specialization}
          </p>
          <p style={{ margin: 0, color: "#666" }}>
            {doctor?.experience} years experience | 📞 {doctor?.phone}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Date Selection */}
          <label style={styles.label}>Select Date</label>
          <input
            style={styles.input}
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            required
          />

          {/* Slot Selection */}
          {form.date && (
            <div>
              <label style={styles.label}>
                Select Time Slot
                {loadingSlots && (
                  <span style={styles.loadingText}> Loading slots...</span>
                )}
              </label>

              {/* Slot Stats */}
              {!loadingSlots && (
                <div style={styles.slotStats}>
                  <span style={styles.availableStat}>
                    ✅ {availableCount} Available
                  </span>
                  <span style={styles.bookedStat}>
                    ❌ {bookedCount} Booked
                  </span>
                  <span style={styles.totalStat}>
                    📅 {totalSlots} Total
                  </span>
                </div>
              )}

              {/* Slots Grid */}
              <div style={styles.slotsGrid}>
                {ALL_SLOTS.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  const isSelected = form.time === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      style={{
                        ...styles.slotBtn,
                        backgroundColor: isBooked
                          ? "#fed7d7"
                          : isSelected
                          ? "#4299e1"
                          : "#c6f6d5",
                        color: isBooked
                          ? "#c53030"
                          : isSelected
                          ? "white"
                          : "#276749",
                        cursor: isBooked ? "not-allowed" : "pointer",
                        border: isSelected
                          ? "2px solid #2b6cb0"
                          : "2px solid transparent",
                        opacity: isBooked ? 0.7 : 1,
                      }}
                      onClick={() => handleSlotSelect(slot)}
                      disabled={isBooked}
                    >
                      {isBooked ? "❌" : isSelected ? "✅" : "🕐"} {slot}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div style={styles.legend}>
                <span style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: "#c6f6d5"}}></span>
                  Available
                </span>
                <span style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: "#4299e1"}}></span>
                  Selected
                </span>
                <span style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: "#fed7d7"}}></span>
                  Booked
                </span>
              </div>
            </div>
          )}

          {/* Symptoms */}
          <label style={styles.label}>Describe Your Symptoms</label>
          <textarea
            style={styles.textarea}
            name="symptoms"
            placeholder="Describe your symptoms in detail..."
            value={form.symptoms}
            onChange={handleChange}
            required
          />

          <button
            style={{
              ...styles.button,
              opacity: !form.time ? 0.6 : 1,
              cursor: !form.time ? "not-allowed" : "pointer"
            }}
            type="submit"
            disabled={!form.time}
          >
            Confirm Booking
          </button>
          <button
            style={styles.backBtn}
            type="button"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </form>

        {/* Hospital Location — shows only after booking */}
        {bookingSuccess && (
          <div>
            <div style={styles.successBanner}>
              ✅ Appointment booked! Here is where you need to go:
            </div>
            <HospitalLocation />
          </div>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#f0f4f8",
    padding: "20px",
  },
  card: {
    backgroundColor: "white",
    padding: "40px",
    borderRadius: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    width: "600px",
  },
  title: {
    textAlign: "center",
    color: "#2d3748",
    marginBottom: "20px",
  },
  doctorInfo: {
    backgroundColor: "#ebf8ff",
    padding: "15px",
    borderRadius: "8px",
    marginBottom: "20px",
  },
  label: {
    display: "block",
    marginBottom: "5px",
    color: "#4a5568",
    fontWeight: "bold",
  },
  loadingText: {
    color: "#4299e1",
    fontSize: "14px",
    fontWeight: "normal",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "5px",
    border: "1px solid #e2e8f0",
    fontSize: "16px",
    boxSizing: "border-box",
  },
  slotStats: {
    display: "flex",
    gap: "15px",
    marginBottom: "10px",
    fontSize: "14px",
  },
  availableStat: {
    color: "#276749",
    fontWeight: "bold",
  },
  bookedStat: {
    color: "#c53030",
    fontWeight: "bold",
  },
  totalStat: {
    color: "#4a5568",
    fontWeight: "bold",
  },
  slotsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "10px",
    marginBottom: "15px",
  },
  slotBtn: {
    padding: "10px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "bold",
    transition: "all 0.2s",
  },
  legend: {
    display: "flex",
    gap: "15px",
    marginBottom: "15px",
    fontSize: "13px",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  legendDot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    display: "inline-block",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "5px",
    border: "1px solid #e2e8f0",
    fontSize: "16px",
    boxSizing: "border-box",
    height: "100px",
    resize: "vertical",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#4299e1",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontSize: "16px",
    marginBottom: "10px",
  },
  backBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#a0aec0",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontSize: "16px",
    cursor: "pointer",
  },
  successBanner: {
    backgroundColor: "#c6f6d5",
    color: "#276749",
    padding: "14px 18px",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    marginTop: "24px",
    textAlign: "center",
  },
};

export default BookAppointment;