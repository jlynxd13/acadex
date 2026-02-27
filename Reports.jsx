import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";
import "../styles/dashboard.css";

export default function Reports() {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <TopHeader
          title="FACULTY REPORTS"
          subtitle="View and Generate System Reports"
        />

        <div className="main-content">
          <div style={{ padding: "20px" }}>
            <h2>Reports Overview</h2>
            <p>This is your reports page content.</p>
          </div>
        </div>
      </div>
    </div>
  );
}