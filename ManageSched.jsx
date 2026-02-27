import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaBook, FaPlus } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/dashboard.css";
import "../styles/managesched.css";

export default function ManageSched() {
  const navigate = useNavigate();
  const [academicYear, setAcademicYear] = useState("");
  const [semester, setSemester] = useState("1st");

  // Generate Academic Year options
  const currentYear = new Date().getFullYear();
  const yearOptions = [
    `${currentYear - 1}-${currentYear}`,
    `${currentYear}-${currentYear + 1}`,
  ];

  // Auth check
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (!user) navigate("/Acadex/AdminAssistant");
    });
    return () => unsub();
  }, [navigate]);

  return (
    <div className="msched-layout">
      <Sidebar />
      <div className="msched-main">
        <TopHeader
          title="MANAGE SCHEDULE"
          subtitle="Manage schedules and tasks with ease"
        />

        <div className="msched-content">
          {/* SINGLE TOP ROW */}
          <div className="msched-top-row">
            {/* LEFT CONTROLS */}
            <div className="msched-left-controls">
              <div className="msched-filter">
                <FaCalendarAlt className="msched-icon" />
                <small><label>Academic Year:</label></small>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                >
                  <option value="">Select Year</option>
                  {yearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="msched-filter">
                <FaBook className="msched-icon" />
                <small><label>Semester:</label></small>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                >
                  <option value="1st">1st Semester</option>
                  <option value="2nd">2nd Semester</option>
                </select>
              </div>
            </div>

            {/* RIGHT BUTTON */}
            <div className="msched-right-controls">
              <button
                className="msched-add-btn"
                onClick={() => navigate("/Acadex/AdminAssistant/CreateSched")}
              >
                <FaPlus style={{ marginRight: "6px" }} />
                Add Exam Schedule
              </button>
            </div>
          </div>

          {/* EMPTY AREA */}
          <div className="msched-empty">
            <p>Select Academic Year and Semester to manage schedules.</p>
          </div>
        </div>
      </div>
    </div>
  );
}