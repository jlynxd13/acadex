import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const SIDEBAR_WIDTH = 220;

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  /* Detect screen size */
  useEffect(() => {
    const resize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  /* Auth */
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      if (!u) return navigate("/Acadex/FacultyLogin");

      const snap = await getDoc(doc(db, "users", u.uid));
      if (!snap.exists()) return navigate("/Acadex/FacultyLogin");

      setUser(snap.data());
    });

    return () => unsub();
  }, [navigate]);

  if (!user) return <h3 style={{ textAlign: "center" }}>Loading...</h3>;

  return (
    <div style={styles.screen}>
      {/* MOBILE TOP BAR */}
      {isMobile && (
        <div style={styles.mobileTopBar}>
          <button style={styles.menuBtn} onClick={() => setOpen(true)}>☰</button>
          <span>Faculty Dashboard</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside
        style={{
          ...styles.sidebar,
          ...(isMobile
            ? { left: open ? 0 : "-100%", width: "70%" }
            : { left: 0, width: SIDEBAR_WIDTH }),
        }}
      >
        {isMobile && (
          <button style={styles.closeBtn} onClick={() => setOpen(false)}>✕</button>
        )}

        {/* SCROLLABLE CONTENT */}
        <div style={styles.sidebarContent}>
          <div style={styles.profile}>
            <div style={styles.avatar}>
              {user.fullName?.charAt(0).toUpperCase()}
            </div>

            {/* NAME */}
            <span style={styles.fullName}>{user.fullName}</span>

            {/* EMAIL — NOW CLEARLY BELOW */}
            <span style={styles.email}>{user.email}</span>
          </div>

          <nav style={styles.nav}>
            {["dashboard", "schedule", "settings"].map((item) => (
              <NavItem
                key={item}
                label={item}
                active={active === item}
                onClick={() => {
                  setActive(item);
                  setOpen(false);
                }}
              />
            ))}
          </nav>
        </div>

        {/* FIXED LOGOUT */}
        <div style={styles.logoutWrap}>
          <button
            style={styles.logout}
            onClick={() => {
              signOut(auth);
              navigate("/Acadex/FacultyLogin");
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* OVERLAY */}
      {isMobile && open && (
        <div style={styles.overlay} onClick={() => setOpen(false)} />
      )}

      {/* MAIN CONTENT */}
      <main
        style={{
          ...styles.main,
          marginLeft: isMobile ? 0 : SIDEBAR_WIDTH,
          paddingTop: isMobile ? 72 : 40,
        }}
      >
        <div style={styles.container}>
          {active === "dashboard" && (
            <>
              <h2>Dashboard</h2>
              <div style={styles.grid}>
                <Card title="📅 My Proctoring Schedule">View assigned exams</Card>
                <Card title="✅ Attendance">Mark exam attendance</Card>
                <Card title="📄 Reports">View exam history</Card>
              </div>
            </>
          )}

          {active === "schedule" && (
            <>
              <h2>My Schedule</h2>
              <Card>No schedules assigned yet.</Card>
            </>
          )}

          {active === "settings" && (
            <>
              <h2>Settings</h2>
              <Card>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> Faculty</p>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

/* NAV ITEM */
function NavItem({ label, active, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        ...styles.navItem,
        background: active ? "#e3f2fd" : "transparent",
        fontWeight: active ? 600 : 500,
      }}
    >
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </div>
  );
}

/* CARD */
function Card({ title, children }) {
  return (
    <div style={styles.card}>
      <h4>{title}</h4>
      <p>{children}</p>
    </div>
  );
}

/* STYLES */
const styles = {
  screen: {
    minHeight: "100vh",
    background: "#f4f6f8",
  },

  mobileTopBar: {
    height: 56,
    background: "#1976d2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    gap: 16,
    padding: "0 16px",
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1200,
  },

  menuBtn: {
    fontSize: 22,
    background: "none",
    border: "none",
    color: "#fff",
    cursor: "pointer",
  },

  sidebar: {
    position: "fixed",
    top: 0,
    height: "100vh",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    boxShadow: "2px 0 12px rgba(0,0,0,0.08)",
    transition: "left 0.3s ease",
    zIndex: 1300,
  },

  sidebarContent: {
    flex: 1,
    padding: 20,
    overflowY: "auto",
  },

  closeBtn: {
    alignSelf: "flex-end",
    margin: 12,
    background: "none",
    border: "none",
    fontSize: 20,
    cursor: "pointer",
  },

  logoutWrap: {
    padding: 16,
    borderTop: "1px solid #eee",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    zIndex: 1100,
  },

  profile: {
    textAlign: "center",
    marginBottom: 24,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: "50%",
    background: "#1976d2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 22,
    margin: "0 auto 10px",
  },

  fullName: {
    display: "block",
    fontWeight: 600,
    fontSize: 15,
    marginBottom: 4,
  },

  email: {
    display: "block",
    fontSize: 12,
    color: "#666",
    wordBreak: "break-word",
  },

  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },

  navItem: {
    padding: "10px 12px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
  },

  logout: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "none",
    background: "#d32f2f",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },

  main: {
    minHeight: "100vh",
  },

  container: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "0 24px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 20,
    marginTop: 20,
  },

  card: {
    background: "#fff",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
  },
};
