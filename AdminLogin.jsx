import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function AdminLogin() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegister) {
        // 🔐 VALIDATION
        if (password !== confirmPassword) {
          alert("Passwords do not match");
          setLoading(false);
          return;
        }

        // 🔹 CREATE AUTH ACCOUNT
        const cred = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        // 🔹 SAVE TO FIRESTORE
        await setDoc(doc(db, "users", cred.user.uid), {
          fullName,
          email,
          role: "Admin Assistant",
          createdAt: new Date(),
        });

        alert("Admin Assistant account created successfully!");
        setIsRegister(false);

        // reset fields
        setFullName("");
        setPassword("");
        setConfirmPassword("");
      } else {
        // 🔹 LOGIN
        const cred = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        const snap = await getDoc(doc(db, "users", cred.user.uid));

        if (!snap.exists()) {
          alert("User record not found");
          return;
        }

        if (snap.data().role !== "Admin Assistant") {
          alert("Admin Assistant access only");
          return;
        }

        navigate("/Acadex/AdminAssistant/Dashboard");
      }
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Admin Assistant</h1>
        <p style={styles.subtitle}>Web-Based Exam Scheduler</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegister && (
            <>
              <input
                style={styles.input}
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              <input
                style={{ ...styles.input, background: "#f3f4f6" }}
                type="text"
                value="Admin Assistant"
                disabled
              />
            </>
          )}

          <input
            style={styles.input}
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder={isRegister ? "Create Password" : "Password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {isRegister && (
            <input
              style={styles.input}
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}

          <button style={styles.button} disabled={loading}>
            {loading
              ? "Processing..."
              : isRegister
              ? "Create Admin Account"
              : "Sign In"}
          </button>
        </form>

        <p style={styles.toggle}>
          {isRegister ? "Already have an account?" : "No admin account yet?"}
          <span
            style={styles.toggleLink}
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? " Sign In" : " Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f6f8",
  },
  card: {
    width: 400,
    padding: "36px 32px",
    background: "#ffffff",
    borderRadius: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    textAlign: "center",
  },
  title: {
    margin: 0,
    fontSize: 26,
    fontWeight: 600,
    color: "#1f2937",
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 24,
    fontSize: 14,
    color: "#6b7280",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  input: {
    padding: "12px 14px",
    fontSize: 15,
    borderRadius: 8,
    border: "1px solid #d1d5db",
    outline: "none",
  },
  button: {
    marginTop: 10,
    padding: "12px",
    fontSize: 15,
    fontWeight: 500,
    color: "#ffffff",
    background: "#2563eb",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
  toggle: {
    marginTop: 16,
    fontSize: 14,
    color: "#6b7280",
  },
  toggleLink: {
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: 500,
  },
};
