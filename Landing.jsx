import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: "center", marginTop: 120 }}>
      <h1>Exam Scheduler System</h1>

      <button
        onClick={() => navigate("/Acadex/AdminAssistant")}
        style={btn}
      >
        Admin Login
      </button>

      <br /><br />

      <button
        onClick={() => navigate("/Acadex/FacultyLogin")}
        style={btn}
      >
        Faculty Login
      </button>
    </div>
  );
}

const btn = {
  padding: "10px 20px",
  fontSize: 16,
  cursor: "pointer",
};
