import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

export default function Step3() {
  return (
    <div className="sp-layout">
      <Sidebar />
      <div className="sp-main">
        <TopHeader title="STEP 3" subtitle="Select subjects" />

        <div className="sp-content">
          <h2>Step 3 Content</h2>
          <p>This is where you will select subjects.</p>
        </div>
      </div>
    </div>
  );
}