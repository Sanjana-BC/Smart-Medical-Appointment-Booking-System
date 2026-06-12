import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "../utils/axios";
import { toast } from "react-toastify";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleNameKeyDown = (e) => {
    const blocked = /[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,<>\/?`~]/;
    if (blocked.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      setForm({ ...form, phone: digitsOnly });
      setErrors({ ...errors, phone: "" });
      return;
    }

    if (name === "name") {
      const lettersOnly = value.replace(/[^a-zA-Z\s.]/g, "");
      setForm({ ...form, name: lettersOnly });
      setErrors({ ...errors, name: "" });
      return;
    }

    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Name is required.";
    } else if (!/^[a-zA-Z\s.]+$/.test(form.name)) {
      newErrors.name = "Name can only contain letters, spaces, and full stops.";
    } else if (form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters.";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address (e.g. user@example.com).";
    }

    if (!form.password) {
      newErrors.password = "Password is required.";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    } else if (!/[A-Z]/.test(form.password)) {
      newErrors.password = "Password must have at least one uppercase letter.";
    } else if (!/[0-9]/.test(form.password)) {
      newErrors.password = "Password must have at least one number.";
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) {
      newErrors.password = "Password must have at least one special character (!@#$%^&* etc).";
    }

    if (!form.phone) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = "Enter a valid 10-digit number starting with 6, 7, 8, or 9.";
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
      await axios.post("/auth/register", form);
      toast.success("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed!");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🏥 Smart Medical System</h2>
        <h3 style={styles.subtitle}>Register</h3>
        <form onSubmit={handleSubmit}>

          {/* Full Name */}
          <input
            style={{
              ...styles.input,
              border: errors.name ? "1px solid red" : "1px solid #e2e8f0",
            }}
            type="text"
            name="name"
            placeholder="Full Name — letters and spaces only"
            value={form.name}
            onChange={handleChange}
            onKeyDown={handleNameKeyDown}
            required
          />
          {errors.name && <p style={styles.error}>⚠ {errors.name}</p>}

          {/* Email */}
          <input
            style={{
              ...styles.input,
              border: errors.email ? "1px solid red" : "1px solid #e2e8f0",
            }}
            type="email"
            name="email"
            placeholder="Email — e.g. example@gmail.com"
            value={form.email}
            onChange={handleChange}
            required
          />
          {errors.email && <p style={styles.error}>⚠ {errors.email}</p>}

          {/* Password */}
          <input
            style={{
              ...styles.input,
              border: errors.password ? "1px solid red" : "1px solid #e2e8f0",
            }}
            type="password"
            name="password"
            placeholder="Password — min 6 chars, A-Z, 0-9, !@#$"
            value={form.password}
            onChange={handleChange}
            required
          />
          {errors.password && <p style={styles.error}>⚠ {errors.password}</p>}

          {/* Phone */}
          <input
            style={{
              ...styles.input,
              border: errors.phone ? "1px solid red" : "1px solid #e2e8f0",
            }}
            type="text"
            name="phone"
            placeholder="Phone — 10 digits starting with 6/7/8/9"
            value={form.phone}
            onChange={handleChange}
            maxLength={10}
            required
          />
          {errors.phone && <p style={styles.error}>⚠ {errors.phone}</p>}

          {/* Role */}
          <select
            style={styles.input}
            name="role"
            value={form.role}
            onChange={handleChange}
          >
            <option value="patient">Patient</option>
          </select>

          <button style={styles.button} type="submit">
            Register
          </button>
        </form>
        <p style={styles.link}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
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
    backgroundColor: "#48bb78",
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

export default Register