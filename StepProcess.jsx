import { useEffect } from "react";
import { auth, db } from "../firebase";
import { getDoc, doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Users,
  Box,
  CheckCircle
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/stepprocess.css";
import "../styles/buttons.css";

export default function StepProcess() {
  const navigate = useNavigate();

  /* ================= AUTH CHECK ================= */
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
      } catch (error) {
        console.error("Auth Error:", error);
        await signOut(auth);
        navigate("/Acadex/AdminAssistant");
      }
    });

    return () => unsub();
  }, [navigate]);

  /* ================= NAVIGATION ================= */
  const handleBack = () => {
    navigate("/Acadex/AdminAssistant/CreateSched");
  };

  const handleStepClick = (path) => {
    navigate(path);
  };

  /* ================= STEPS ================= */
  const steps = [
    {
      label: "Step 1",
      description: "Select school year, semester, exam type",
      icon: <FileText size={24} />,
      path: "/Acadex/AdminAssistant/CreateSched/Step1"
    },
    {
      label: "Step 2",
      description: "Select program and year level",
      icon: <Calendar size={24} />,
      path: "/Acadex/AdminAssistant/CreateSched/Step2"
    },
    {
      label: "Step 3",
      description: "Select subjects",
      icon: <Users size={24} />,
      path: "/Acadex/AdminAssistant/CreateSched/Step3"
    },
    {
      label: "Step 4",
      description: "Assign faculties and rooms",
      icon: <Box size={24} />,
      path: "/Acadex/AdminAssistant/CreateSched/Step4"
    },
    {
      label: "Finalize",
      description: "Review & submit",
      icon: <CheckCircle size={24} />,
      path: "/Acadex/AdminAssistant/CreateSched/Finalize"
    }
  ];

  return (
    <div className="sp-layout">
      <Sidebar />

      <div className="sp-main">
        <TopHeader title="STEP PROCESS" subtitle="Create Exam Schedule" />

        <div className="sp-content">
          <button className="btn-back" onClick={handleBack}>
            <ArrowLeft size={14} />
            Back
          </button>

          <div className="sp-cards-row">
            {steps.map((step) => (
              <div
                key={step.label}
                className="sp-card"
                onClick={() => handleStepClick(step.path)}
              >
                <div className="sp-card-icon">{step.icon}</div>
                <div className="sp-card-label">{step.label}</div>
                <div className="sp-card-description">
                  {step.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}