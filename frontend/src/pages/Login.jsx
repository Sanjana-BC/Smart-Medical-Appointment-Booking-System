import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.includes("@") || !form.email.includes(".")) {
      newErrors.email = "Enter a valid email address.";
    }
    if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    try {
      const res = await axios.post("/auth/login", form);
      login(res.data.user, res.data.token);
      toast.success("Login successful!");
      if (res.data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed!");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.brandText}>
        <span style={styles.brandIcon}>🏥</span>
        <span style={styles.brandName}>Smart Medical System</span>
        <p style={styles.brandTagline}>Your health, managed smart</p>
      </div>
      <div style={styles.card}>
        <h2 style={styles.title}>🏥 Smart Medical System</h2>
        <h3 style={styles.subtitle}>Login</h3>
        <form onSubmit={handleSubmit}>

          <input
            style={{
              ...styles.input,
              border: errors.email ? "1px solid red" : "1px solid #e2e8f0",
            }}
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          {errors.email && <p style={styles.error}>{errors.email}</p>}

          <input
            style={{
              ...styles.input,
              border: errors.password ? "1px solid red" : "1px solid #e2e8f0",
            }}
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />
          {errors.password && <p style={styles.error}>{errors.password}</p>}

          <button style={styles.button} type="submit">
            Login
          </button>
        </form>
        <p style={styles.link}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0a2540 0%, #0d6e8a 50%, #1a9e8a 100%)",
  },
  brandText: {
    textAlign: "center",
    marginBottom: "28px",
  },
  brandIcon: {
    fontSize: "40px",
    display: "block",
    marginBottom: "10px",
  },
  brandName: {
    fontSize: "26px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "0.5px",
  },
  brandTagline: {
    fontSize: "14px",
    color: "rgba(255,255,255,0.6)",
    marginTop: "6px",
  },
  card: {
    backgroundColor: "white",
    padding: "40px",
    borderRadius: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    width: "400px",
  },
  title: {
    textAlign: "center",
    color: "#2d3748",
    marginBottom: "10px",
  },
  subtitle: {
    textAlign: "center",
    color: "#4a5568",
    marginBottom: "20px",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "5px",
    borderRadius: "5px",
    border: "1px solid #e2e8f0",
    fontSize: "16px",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#4299e1",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontSize: "16px",
    cursor: "pointer",
    marginTop: "10px",
  },
  link: {
    textAlign: "center",
    marginTop: "15px",
  },
  error: {
    color: "red",
    fontSize: "12px",
    marginBottom: "10px",
    marginTop: "2px",
  },
};

export default Login;