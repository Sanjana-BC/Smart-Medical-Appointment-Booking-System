import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [activeTab, setActiveTab] = useState("current");
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [presSearch, setPresSearch] = useState(""); // FIX 1: added missing state
  const [uploadForm, setUploadForm] = useState({
    patientId: "",
    doctorId: "",
    appointmentId: "",
    notes: "",
    file: null
  });

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/login");
      return;
    }
    fetchAppointments();
    fetchDoctors();
    fetchPrescriptions();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get("/appointments/all");
      setAppointments(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await axios.get("/doctors/all");
      setDoctors(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const res = await axios.get("/prescriptions/all");
      setPrescriptions(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`/appointments/status/${id}`, { status });
      toast.success(`Appointment ${status}!`);
      fetchAppointments();
    } catch (err) {
      toast.error("Failed to update status!");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await axios.delete(`/appointments/delete/${id}`);
      toast.success("Record deleted successfully!");
      fetchAppointments();
    } catch (err) {
      toast.error("Failed to delete record!");
    }
  };

  const handleUpload = async () => {
    try {
      if (!uploadForm.file) {
        toast.error("Please select a file!");
        return;
      }
      const formData = new FormData();
      formData.append("patientId", uploadForm.patientId);
      formData.append("doctorId", uploadForm.doctorId);
      formData.append("appointmentId", uploadForm.appointmentId);
      formData.append("notes", uploadForm.notes);
      formData.append("file", uploadForm.file);

      await axios.post("/prescriptions/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("Prescription uploaded successfully!");
      setShowUploadForm(false);
      setUploadForm({
        patientId: "",
        doctorId: "",
        appointmentId: "",
        notes: "",
        file: null
      });
      fetchPrescriptions();
    } catch (err) {
      toast.error("Upload failed!");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const totalAppointments = appointments.length;
  const pendingAppointments = appointments.filter(a => a.status === "pending").length;
  const confirmedAppointments = appointments.filter(a => a.status === "confirmed").length;
  const cancelledAppointments = appointments.filter(a => a.status === "cancelled").length;

  const currentAppointments = appointments.filter(
    a => a.status === "pending" || a.status === "confirmed"
  );

  const historyAppointments = appointments.filter(
    a => a.status === "completed" || a.status === "cancelled"
  );

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h2 style={styles.navTitle}>🏥 Smart Medical System — Admin</h2>
        <div>
          <span style={styles.welcome}>Welcome, {user?.name}!</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Analytics Cards */}
        <div style={styles.cardGrid}>
          <div style={{...styles.analyticsCard, backgroundColor: "#4299e1"}}>
            <h2 style={styles.cardNumber}>{totalAppointments}</h2>
            <p style={styles.cardLabel}>Total Appointments</p>
          </div>
          <div style={{...styles.analyticsCard, backgroundColor: "#f6ad55"}}>
            <h2 style={styles.cardNumber}>{pendingAppointments}</h2>
            <p style={styles.cardLabel}>Pending</p>
          </div>
          <div style={{...styles.analyticsCard, backgroundColor: "#48bb78"}}>
            <h2 style={styles.cardNumber}>{confirmedAppointments}</h2>
            <p style={styles.cardLabel}>Confirmed</p>
          </div>
          <div style={{...styles.analyticsCard, backgroundColor: "#fc8181"}}>
            <h2 style={styles.cardNumber}>{cancelledAppointments}</h2>
            <p style={styles.cardLabel}>Cancelled</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              backgroundColor: activeTab === "current" ? "#4299e1" : "#e2e8f0",
              color: activeTab === "current" ? "white" : "black"
            }}
            onClick={() => setActiveTab("current")}
          >
            📅 Current Appointments
          </button>
          <button
            style={{
              ...styles.tab,
              backgroundColor: activeTab === "history" ? "#4299e1" : "#e2e8f0",
              color: activeTab === "history" ? "white" : "black"
            }}
            onClick={() => setActiveTab("history")}
          >
            📋 History
          </button>
          <button
            style={{
              ...styles.tab,
              backgroundColor: activeTab === "prescriptions" ? "#4299e1" : "#e2e8f0",
              color: activeTab === "prescriptions" ? "white" : "black"
            }}
            onClick={() => setActiveTab("prescriptions")}
          >
            🗂️ Health Records
          </button>
          <button
            style={{
              ...styles.tab,
              backgroundColor: activeTab === "doctors" ? "#4299e1" : "#e2e8f0",
              color: activeTab === "doctors" ? "white" : "black"
            }}
            onClick={() => setActiveTab("doctors")}
          >
            🩺 All Doctors
          </button>
        </div>

        {/* Current Appointments Tab */}
        {activeTab === "current" && (
          <div style={styles.card}>
            <h3>📅 Current Appointments</h3>
            {currentAppointments.length === 0 ? (
              <p>No current appointments found!</p>
            ) : (
              currentAppointments.map((apt) => (
                <div key={apt._id} style={styles.appointmentCard}>
                  <div>
                    <h4 style={{ margin: 0 }}>Patient: {apt.patient?.name}</h4>
                    <p style={{ margin: 0, color: "#666" }}>
                      Doctor: {apt.doctor?.name} ({apt.doctor?.specialization})
                    </p>
                    <p style={{ margin: 0 }}>
                      📅 {apt.date} | ⏰ {apt.time}
                    </p>
                    <p style={{ margin: 0 }}>Symptoms: {apt.symptoms}</p>
                  </div>
                  <div style={styles.actionButtons}>
                    <span style={{
                      ...styles.status,
                      backgroundColor:
                        apt.status === "confirmed" ? "#48bb78" : "#f6ad55"
                    }}>
                      {apt.status}
                    </span>
                    {apt.status === "pending" && (
                      <>
                        <button
                          style={styles.confirmBtn}
                          onClick={() => handleStatusUpdate(apt._id, "confirmed")}
                        >
                          Confirm
                        </button>
                        <button
                          style={styles.cancelBtn}
                          onClick={() => handleStatusUpdate(apt._id, "cancelled")}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {apt.status === "confirmed" && (
                      <div>
                        <button
                          style={styles.completeBtn}
                          onClick={() => handleStatusUpdate(apt._id, "completed")}
                        >
                          Complete
                        </button>
                        <button
                          style={{...styles.uploadBtn, marginLeft: "8px"}}
                          onClick={() => {
                            setUploadForm({
                              ...uploadForm,
                              appointmentId: apt._id,
                              patientId: apt.patient?._id,
                              doctorId: apt.doctor?._id
                            });
                            setShowUploadForm(apt._id);
                          }}
                        >
                          Upload 🗂️ Health Records
                        </button>
                        {showUploadForm === apt._id && (
                          <div style={styles.inlineUploadForm}>
                            <input
                              style={styles.input}
                              type="text"
                              placeholder="Notes / Diagnosis (optional)"
                              value={uploadForm.notes}
                              onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
                            />
                            <input
                              style={styles.input}
                              type="file"
                              accept=".jpg,.jpeg,.png,.pdf"
                              onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })}
                            />
                            <div style={{ display: "flex", gap: "8px" }}>
                              <button style={styles.confirmBtn} onClick={handleUpload}>
                                Upload
                              </button>
                              <button style={styles.cancelBtn} onClick={() => setShowUploadForm(false)}>
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div style={styles.card}>
            <h3>📋 Appointment History</h3>
            {historyAppointments.length === 0 ? (
              <p>No history found!</p>
            ) : (
              (() => {
                const grouped = historyAppointments.reduce((acc, apt) => {
                  const date = apt.date;
                  if (!acc[date]) acc[date] = [];
                  acc[date].push(apt);
                  return acc;
                }, {});

                const sortedDates = Object.keys(grouped).sort(
                  (a, b) => new Date(b) - new Date(a)
                );

                return sortedDates.map(date => (
                  <div key={date} style={styles.dateGroup}>
                    <h4 style={styles.dateHeader}>📅 {date}</h4>
                    {grouped[date].map((apt) => (
                      <div key={apt._id} style={styles.appointmentCard}>
                        <div>
                          <h4 style={{ margin: 0 }}>Patient: {apt.patient?.name}</h4>
                          <p style={{ margin: 0, color: "#666" }}>
                            Doctor: {apt.doctor?.name} ({apt.doctor?.specialization})
                          </p>
                          <p style={{ margin: 0 }}>⏰ {apt.time}</p>
                          <p style={{ margin: 0 }}>Symptoms: {apt.symptoms}</p>
                        </div>
                        <div style={styles.actionButtons}>
                          <span style={{
                            ...styles.status,
                            backgroundColor: apt.status === "completed" ? "#4299e1" : "#fc8181"
                          }}>
                            {apt.status}
                          </span>
                          <button
                            style={styles.deleteBtn}
                            onClick={() => handleDelete(apt._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ));
              })()
            )}
          </div>
        )}

        {/* FIX 2, 3, 4: Prescriptions Tab — removed old duplicate list, removed orphaned upload form, fixed closing tags */}
        {activeTab === "prescriptions" && (
          <div style={styles.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0 }}>🗂️ Health Records</h3>
              <input
                style={{ padding: "8px 15px", borderRadius: "5px", border: "1px solid #e2e8f0", fontSize: "14px", width: "250px" }}
                type="text"
                placeholder="🔍 Search patient by name..."
                value={presSearch}
                onChange={(e) => setPresSearch(e.target.value)}
              />
            </div>

            {(() => {
              const grouped = prescriptions.reduce((acc, pres) => {
                const name = pres.patient?.name || "Unknown";
                if (!acc[name]) acc[name] = [];
                acc[name].push(pres);
                return acc;
              }, {});

              const filteredNames = Object.keys(grouped).filter(name =>
                name.toLowerCase().includes(presSearch.toLowerCase())
              );

              if (filteredNames.length === 0) return <p>No prescriptions found!</p>;

              return filteredNames.map(patientName => {
                const sorted = [...grouped[patientName]].sort(
                  (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                );

                return (
                  <div key={patientName} style={styles.patientGroup}>
                    <h4 style={styles.patientGroupHeader}>👤 {patientName}</h4>
                    {sorted.map((pres) => (
                      <div key={pres._id} style={styles.prescriptionCard}>
                        <div>
                          <p style={{ margin: 0, color: "#666" }}>
                            🩺 {pres.doctor?.name} ({pres.doctor?.specialization})
                          </p>
                          <p style={{ margin: 0, color: "#888", fontSize: "13px" }}>
                            📅 {new Date(pres.createdAt).toLocaleDateString()}
                          </p>
                          {pres.notes && (
                            <p style={{ margin: 0, fontSize: "13px", color: "#555" }}>
                              📝 {pres.notes}
                            </p>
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
                    ))}
                  </div>
                );
              });
            })()}
          </div>
        )}

        {/* Doctors Tab */}
        {activeTab === "doctors" && (
          <div style={styles.card}>
            <h3>🩺 All Doctors ({doctors.length})</h3>
            <div style={styles.doctorGrid}>
              {doctors.map((doctor) => (
                <div key={doctor._id} style={styles.doctorCard}>
                  <h4 style={{ margin: 0 }}>{doctor.name}</h4>
                  <p style={{ margin: 0, color: "#4299e1" }}>
                    {doctor.specialization}
                  </p>
                  <p style={{ margin: 0, color: "#666" }}>
                    Experience: {doctor.experience} years
                  </p>
                  <p style={{ margin: 0, color: "#666" }}>
                    📞 {doctor.phone}
                  </p>
                  <div style={styles.symptomsBox}>
                    {doctor.symptoms.map((s, i) => (
                      <span key={i} style={styles.symptomTag}>{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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
    backgroundColor: "#2d3748",
    color: "white",
  },
  navTitle: { margin: 0, color: "white" },
  welcome: { marginRight: "15px", color: "white" },
  logoutBtn: {
    padding: "8px 16px",
    backgroundColor: "white",
    color: "#2d3748",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  content: { padding: "30px" },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
    marginBottom: "30px",
  },
  analyticsCard: {
    padding: "20px",
    borderRadius: "10px",
    color: "white",
    textAlign: "center",
  },
  cardNumber: { margin: 0, fontSize: "40px" },
  cardLabel: { margin: 0, fontSize: "14px" },
  tabs: { display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" },
  tab: {
    padding: "10px 20px",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
  },
  card: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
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
  actionButtons: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  status: {
    padding: "4px 10px",
    borderRadius: "20px",
    color: "white",
    fontSize: "12px",
  },
  confirmBtn: {
    padding: "6px 12px",
    backgroundColor: "#48bb78",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  cancelBtn: {
    padding: "6px 12px",
    backgroundColor: "#fc8181",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  completeBtn: {
    padding: "6px 12px",
    backgroundColor: "#4299e1",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  deleteBtn: {
    padding: "6px 12px",
    backgroundColor: "#e53e3e",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  uploadBtn: {
    padding: "8px 16px",
    backgroundColor: "#1a365d",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  inlineUploadForm: {
    backgroundColor: "#f7fafc",
    padding: "15px",
    borderRadius: "8px",
    marginTop: "10px",
    border: "1px solid #e2e8f0",
    width: "250px",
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
  viewBtn: {
    padding: "8px 16px",
    backgroundColor: "#4299e1",
    color: "white",
    borderRadius: "5px",
    textDecoration: "none",
    fontSize: "14px",
  },
  doctorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "20px",
  },
  doctorCard: {
    padding: "15px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
  },
  symptomsBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: "5px",
    marginTop: "10px",
  },
  symptomTag: {
    padding: "2px 8px",
    backgroundColor: "#ebf8ff",
    color: "#4299e1",
    borderRadius: "20px",
    fontSize: "12px",
  },
  dateGroup: {
    marginBottom: "20px",
  },
  dateHeader: {
    backgroundColor: "#ebf8ff",
    padding: "8px 15px",
    borderRadius: "5px",
    color: "#2d3748",
    marginBottom: "10px",
  },
  patientGroup: {
    marginBottom: "25px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    overflow: "hidden",
  },
  patientGroupHeader: {
    margin: 0,
    padding: "10px 15px",
    backgroundColor: "#ebf8ff",
    color: "#2d3748",
    borderBottom: "1px solid #e2e8f0",
  },
  prescriptionCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 15px",
    borderBottom: "1px solid #f0f4f8",
  },
};

export default AdminDashboard;