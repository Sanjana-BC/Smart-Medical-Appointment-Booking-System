import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import HospitalLocation from "../components/HospitalLocation";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [symptom, setSymptom] = useState("");
  const [suggestedDoctors, setSuggestedDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchAppointments();
    fetchPrescriptions();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`/appointments/patient/${user.id}`);
      setAppointments(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const res = await axios.get(`/prescriptions/patient/${user.id}`);
      setPrescriptions(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSymptomSearch = async () => {
    if (!symptom) {
      toast.error("Please enter a symptom!");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`/doctors/suggest/${symptom}`);
      setSuggestedDoctors(res.data.doctors);
      toast.success(`Found ${res.data.doctors.length} doctors!`);
    } catch (err) {
      toast.error("No doctors found for this symptom!");
      setSuggestedDoctors([]);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleCancelAppointment = async (id) => {
    try {
      await axios.put(`/appointments/cancel/${id}`);
      toast.success("Appointment cancelled!");
      fetchAppointments();
    } catch (err) {
      toast.error("Failed to cancel appointment!");
    }
  };

  const activeAppointments = appointments.filter(
    (apt) => apt.status === "pending" || apt.status === "confirmed"
  );

  const historyAppointments = appointments.filter(
    (apt) => apt.status === "completed" || apt.status === "cancelled"
  );

  const renderAppointmentCard = (apt) => (
    <div key={apt._id} style={styles.appointmentCard}>
      <div>
        <h4 style={{ margin: 0 }}>{apt.doctor?.name}</h4>
        <p style={{ margin: 0, color: "#666" }}>
          {apt.doctor?.specialization}
        </p>
        <p style={{ margin: 0 }}>
          📅 {apt.date} | ⏰ {apt.time}
        </p>
        <p style={{ margin: 0 }}>Symptoms: {apt.symptoms}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
        <span style={{
          ...styles.status,
          backgroundColor:
            apt.status === "confirmed" ? "#48bb78" :
            apt.status === "cancelled" ? "#fc8181" :
            apt.status === "completed" ? "#4299e1" : "#f6ad55"
        }}>
          {apt.status}
        </span>
        {(apt.status === "pending" || apt.status === "confirmed") && (
          <button
            style={styles.cancelBtn}
            onClick={() => handleCancelAppointment(apt._id)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h2 style={styles.navTitle}>🏥 Smart Medical System</h2>
        <div>
          <span style={styles.welcome}>Welcome, {user?.name}!</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.card}>
          <h3>🤖 AI Doctor Suggestion</h3>
          <p>Enter your symptom to find the right doctor</p>
          <div style={styles.searchBox}>
            <input
              style={styles.searchInput}
              type="text"
              placeholder="Enter symptom (e.g. chest pain, headache)"
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
            />
            <button
              style={styles.searchBtn}
              onClick={handleSymptomSearch}
              disabled={loading}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          {suggestedDoctors.length > 0 && (
            <div>
              <h4>Suggested Doctors:</h4>
              {suggestedDoctors.map((doctor) => (
                <div key={doctor._id} style={styles.doctorCard}>
                  <div>
                    <h4 style={{ margin: 0 }}>{doctor.name}</h4>
                    <p style={{ margin: 0, color: "#666" }}>
                      {doctor.specialization} | {doctor.experience} years exp
                    </p>
                    <p style={{ margin: 0, color: "#666" }}>
                      📞 {doctor.phone}
                    </p>
                  </div>
                  <button
                    style={styles.bookBtn}
                    onClick={() => navigate("/book", { state: { doctor } })}
                  >
                    Book Appointment
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={styles.card}>
          <div style={styles.tabs}>
            <button
              style={{
                ...styles.tab,
                backgroundColor: activeTab === "active" ? "#4299e1" : "#e2e8f0",
                color: activeTab === "active" ? "white" : "black"
              }}
              onClick={() => setActiveTab("active")}
            >
              📅 My Appointments ({activeAppointments.length})
            </button>
            <button
              style={{
                ...styles.tab,
                backgroundColor: activeTab === "history" ? "#4299e1" : "#e2e8f0",
                color: activeTab === "history" ? "white" : "black"
              }}
              onClick={() => setActiveTab("history")}
            >
              📋 History ({historyAppointments.length})
            </button>
            <button
              style={{
                ...styles.tab,
                backgroundColor: activeTab === "health" ? "#4299e1" : "#e2e8f0",
                color: activeTab === "health" ? "white" : "black"
              }}
              onClick={() => setActiveTab("health")}
            >
              🏥 Health Records ({prescriptions.length})
            </button>
          </div>

          {activeTab === "active" && (
            <div>
              <h3>📅 My Appointments</h3>
              {activeAppointments.length === 0 ? (
                <p style={{ color: "#666" }}>No active appointments! Search for a doctor above to book one.</p>
              ) : (
                activeAppointments.map(renderAppointmentCard)
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div>
              <h3>📋 Appointment History</h3>
              {historyAppointments.length === 0 ? (
                <p style={{ color: "#666" }}>No appointment history found!</p>
              ) : (
                historyAppointments.map(renderAppointmentCard)
              )}
            </div>
          )}

          {activeTab === "health" && (
            <div>
              <h3>🏥 Health Records</h3>
              {prescriptions.length === 0 ? (
                <p style={{ color: "#666" }}>
                  No health records found! Your doctor will upload prescriptions after your appointment.
                </p>
              ) : (
                prescriptions.map((pres) => (
                  <div key={pres._id} style={styles.appointmentCard}>
                    <div>
                      <h4 style={{ margin: 0 }}>Dr. {pres.doctor?.name}</h4>
                      <p style={{ margin: 0, color: "#666" }}>
                        {pres.doctor?.specialization}
                      </p>
                      <p style={{ margin: 0 }}>
                        📅 {new Date(pres.createdAt).toLocaleDateString()}
                      </p>
                      {pres.notes && (
                        <p style={{ margin: 0 }}>Notes: {pres.notes}</p>
                      )}
                    </div>
                    <a
                      href={`http://localhost:5000/${pres.filePath}`}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.viewBtn}
                    >
                      View File
                    </a>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Hospital Location — always visible on dashboard */}
        <HospitalLocation />

      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: "100vh", backgroundColor: "#f0f4f8" },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 30px",
    backgroundColor: "#4299e1",
    color: "white",
  },
  navTitle: { margin: 0 },
  welcome: { marginRight: "15px" },
  logoutBtn: {
    padding: "8px 16px",
    backgroundColor: "white",
    color: "#4299e1",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  content: { padding: "30px" },
  card: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    marginBottom: "20px",
  },
  searchBox: { display: "flex", gap: "10px", marginTop: "10px" },
  searchInput: {
    flex: 1,
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #e2e8f0",
    fontSize: "16px",
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #e2e8f0",
    fontSize: "16px",
    marginBottom: "10px",
    boxSizing: "border-box",
  },
  searchBtn: {
    padding: "10px 20px",
    backgroundColor: "#4299e1",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  doctorCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  bookBtn: {
    padding: "8px 16px",
    backgroundColor: "#48bb78",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  tabs: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },
  tab: {
    padding: "10px 20px",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
  },
  appointmentCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  status: {
    padding: "4px 10px",
    borderRadius: "20px",
    color: "white",
    fontSize: "12px",
  },
  cancelBtn: {
    padding: "6px 12px",
    backgroundColor: "#fc8181",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  viewBtn: {
    padding: "8px 16px",
    backgroundColor: "#4299e1",
    color: "white",
    borderRadius: "5px",
    textDecoration: "none",
    fontSize: "14px",
  },
};

export default Dashboard;