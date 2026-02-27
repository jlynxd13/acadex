import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

export default function Step4() {
  return (
    <div className="sp-layout">
      <Sidebar />
      <div className="sp-main">
        <TopHeader title="STEP 4" subtitle="Assign faculties and rooms" />

        <div className="sp-content">
          <h2>Step 4 Content</h2>
          <p>This is where you assign faculties and rooms.</p>
        </div>
      </div>
    </div>
  );
}