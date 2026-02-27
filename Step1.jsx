import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/step1process.css";

export default function Step1() {
  const navigate = useNavigate();

  const [step1Data, setStep1Data] = useState({
    dateFrom: "",
    dateTo: "",
    timeSlot: "",
    duration: "",
    academicYear: "",
    semester: ""
  });

  const handleBack = () => {
    navigate("/Acadex/AdminAssistant/CreateSched");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStep1Data((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNext = () => {
    // 🔹 Basic validation
    if (
      !step1Data.dateFrom ||
      !step1Data.dateTo ||
      !step1Data.timeSlot ||
      !step1Data.duration ||
      !step1Data.academicYear ||
      !step1Data.semester
    ) {
      alert("Please fill in all fields.");
      return;
    }

    // 🔹 Navigate to Step 2 and pass data
    navigate("/Acadex/AdminAssistant/CreateSched/Step2", {
      state: { step1Data }
    });
  };

  return (
    <div className="sp-layout">
      <Sidebar />

      <div className="sp-main">
        <TopHeader
          title="STEP 1"
          subtitle="Select school year, semester, and exam details"
        />

        <div className="step1-content">

          {/* BACK BUTTON */}
          <button className="btn-back" onClick={handleBack}>
            <ArrowLeft size={14} />
            Back
          </button>

          {/* FORM CARD */}
          <div className="step1-card">

            <h3 className="step1-card-title">Exam Setup</h3>

            {/* DATE RANGE */}
            <div className="step1-row">
              <div className="step1-group">
                <label>Date From</label>
                <input
                  type="date"
                  name="dateFrom"
                  value={step1Data.dateFrom}
                  onChange={handleChange}
                />
              </div>

              <div className="step1-group">
                <label>Date To</label>
                <input
                  type="date"
                  name="dateTo"
                  value={step1Data.dateTo}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* TIME SLOT + DURATION */}
            <div className="step1-row">
              <div className="step1-group">
                <label>Time Slot</label>
                <input
                  type="time"
                  name="timeSlot"
                  value={step1Data.timeSlot}
                  onChange={handleChange}
                />
              </div>

              <div className="step1-group">
                <label>Duration (minutes)</label>
                <input
                  type="number"
                  name="duration"
                  placeholder="e.g. 120"
                  value={step1Data.duration}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ACADEMIC YEAR + SEMESTER */}
            <div className="step1-row">
              <div className="step1-group">
                <label>Academic Year</label>
                <input
                  type="text"
                  name="academicYear"
                  placeholder="2025 - 2026"
                  value={step1Data.academicYear}
                  onChange={handleChange}
                />
              </div>

              <div className="step1-group">
                <label>Semester</label>
                <select
                  name="semester"
                  value={step1Data.semester}
                  onChange={handleChange}
                >
                  <option value="">Select Semester</option>
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                  <option value="Summer">Summer</option>
                </select>
              </div>
            </div>

            {/* NEXT BUTTON */}
            <div className="step1-actions">
              <button
                className="step1-next-btn"
                onClick={handleNext}
              >
                Next
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}