import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function FacultyRegistration() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const register = async (e) => {
    e.preventDefault();

    /* ================= VALIDATION ================= */
    if (!employmentType) {
      alert("Please select employment type");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      /* ================= CREATE AUTH ACCOUNT ================= */
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      /* ================= SAVE TO FIRESTORE ================= */
      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        fullName: fullName,
        email: email,
        role: "Faculty", // 🔒 STATIC ROLE
        employmentType: employmentType, // Full-Time / Part-Time
        status: "Active",
        createdAt: serverTimestamp(),
      });

      alert("Faculty account created successfully!");
      navigate("/Acadex/FacultyLogin");

    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        alert("Email already registered. Redirecting to login...");
        navigate("/Acadex/FacultyLogin");
      } else if (err.code === "auth/weak-password") {
        alert("Password must be at least 6 characters.");
      } else {
        console.error(err);
        alert("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.screen}>
      <form style={styles.card} onSubmit={register}>
        <h3 style={styles.title}>Create Faculty Account</h3>

        {/* FULL NAME */}
        <input
          style={styles.input}
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        {/* EMAIL */}
        <input
          style={styles.input}
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* FACULTY (STATIC) */}
        <input
          style={{ ...styles.input, background: "#f0f0f0" }}
          value="Faculty"
          disabled
        />

        {/* EMPLOYMENT TYPE */}
        <select
          style={styles.input}
          value={employmentType}
          onChange={(e) => setEmploymentType(e.target.value)}
          required
        >
          <option value="">Select Employment Type</option>
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
        </select>

        {/* PASSWORD */}
        <input
          style={styles.input}
          type="password"
          placeholder="Create Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {/* CONFIRM PASSWORD */}
        <input
          style={styles.input}
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <button style={styles.button} disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>

        <p
          style={styles.link}
          onClick={() => navigate("/Acadex/FacultyLogin")}
        >
          Already have an account? Login
        </p>
      </form>
    </div>
  );
}

/* ================= STYLES ================= */
const styles = {
  screen: {
    minHeight: "100vh",
    background: "#f4f6f8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "90%",
    maxWidth: 380,
    background: "#fff",
    padding: 25,
    borderRadius: 12,
    display: "flex",
    flexDirection: "column",
    gap: 14,
    boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
  },
  title: {
    textAlign: "center",
    marginBottom: 10,
  },
  input: {
    padding: 14,
    fontSize: 15,
    borderRadius: 8,
    border: "1px solid #ccc",
  },
  button: {
    padding: 14,
    borderRadius: 8,
    border: "none",
    background: "#1976d2",
    color: "#fff",
    fontSize: 16,
    marginTop: 10,
    cursor: "pointer",
  },
  link: {
    marginTop: 15,
    fontSize: 14,
    color: "#1976d2",
    textAlign: "center",
    cursor: "pointer",
  },
};
