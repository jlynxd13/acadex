import { useEffect } from "react";
import { auth, db } from "../firebase";
import { getDoc, doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/addsched.css";
import "../styles/buttons.css"; // Reuse button styles
import "../styles/textcontent.css";

export default function AddSched() {
  const navigate = useNavigate();

  // AUTH CHECK
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      if (!u) {
        navigate("/Acadex/AdminAssistant");
        return;
      }

      try {
        const snap = await getDoc(doc(db, "users", u.uid));
        if (!snap.exists() || snap.data().role !== "Admin Assistant") {
          await signOut(auth);
          navigate("/Acadex/AdminAssistant");
        }
      } catch {
        await signOut(auth);
        navigate("/Acadex/AdminAssistant");
      }
    });

    return () => unsub();
  }, [navigate]);

  return (
    <div className="addsched-layout">
      <Sidebar />

      <div className="addsched-main">
        <TopHeader
          title="ADD EXAM SCHEDULE"
          subtitle="Redirect to Manage Schedules"
        />

        <div className="addsched-content">
          {/* BACK BUTTON */}
          <button
            className="btn-back" // Reuse button style
            onClick={() => navigate("/Acadex/AdminAssistant/ManageSchedule")}
          >
            <ArrowLeft size={14} /> Back
          </button>

          {/* INSTRUCTION TEXT */}
          <div className="text-content">
            <small>
              Please fill out all necessary details in the upcoming steps to add a new exam schedule.
            </small>
          </div>

          {/* PROCEED BUTTON BELOW TEXT */}
          <div style={{ marginTop: "15px" }}>
            <button
              className="btn-proceed"
              onClick={() => navigate("/Acadex/AdminAssistant/Process")}
            >
              Proceed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}