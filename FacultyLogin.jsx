import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function FacultyLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/Acadex/FacultyDashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <h2>Faculty Portal</h2>
        <p>Mobile Access</p>
      </div>

      <form style={styles.card} onSubmit={login}>
        <input
          style={styles.input}
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button style={styles.button}>Login</button>

        <p
          style={styles.link}
          onClick={() => navigate("/Acadex/FacultyRegistrationForm")}
        >
          Create Faculty Account
        </p>
      </form>
    </div>
  );
}

const styles = {
  screen: {
    minHeight: "100vh",
    background: "#f4f6f8",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  header: {
    marginTop: 60,
    marginBottom: 30,
    textAlign: "center",
  },
  card: {
    width: "90%",
    maxWidth: 360,
    background: "#fff",
    padding: 25,
    borderRadius: 12,
    boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  input: {
    padding: 14,
    fontSize: 16,
    borderRadius: 8,
    border: "1px solid #ccc",
  },
  button: {
    padding: 14,
    fontSize: 16,
    borderRadius: 8,
    border: "none",
    background: "#1976d2",
    color: "#fff",
    marginTop: 10,
  },
  link: {
    marginTop: 15,
    fontSize: 14,
    color: "#1976d2",
    textAlign: "center",
    cursor: "pointer",
  },
};
