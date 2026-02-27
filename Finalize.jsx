import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

export default function Finalize() {
  return (
    <div className="sp-layout">
      <Sidebar />
      <div className="sp-main">
        <TopHeader title="FINALIZE" subtitle="Review and submit schedule" />

        <div className="sp-content">
          <h2>Finalize Step</h2>
          <p>Review all information before submitting the schedule.</p>
        </div>
      </div>
    </div>
  );
}