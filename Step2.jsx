/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/step2process.css";

export default function Step2() {
  const navigate = useNavigate();

  const [step2Data, setStep2Data] = useState({
    program: "",
    yearLevel: "",
    sections: []
  });

  const [allSections, setAllSections] = useState([]);

  const programOptions = ["BSIT", "BSCS"];
  const yearLevelOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

  const handleBack = () => {
    navigate("/Acadex/AdminAssistant/CreateSched/Step1");
  };

  const handleNext = () => {
    if (
      !step2Data.program ||
      !step2Data.yearLevel ||
      step2Data.sections.length === 0
    ) {
      alert("Please complete all fields.");
      return;
    }

    navigate("/Acadex/AdminAssistant/CreateSched/Step3");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setStep2Data((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Auto-generate sections
  useEffect(() => {
    if (!step2Data.yearLevel) {
      setAllSections([]);
      setStep2Data((prev) => ({ ...prev, sections: [] }));
      return;
    }

    const match = step2Data.yearLevel.match(/^(\d)/);
    const levelNum = match ? match[1] : "";

    const generated = ["A", "B", "C", "D", "E"].map(
      (letter) => `${levelNum}${letter}`
    );

    setAllSections(generated);

    setStep2Data((prev) => ({
      ...prev,
      sections: []
    }));
  }, [step2Data.yearLevel]);

  const toggleSection = (section) => {
    setStep2Data((prev) => {
      const exists = prev.sections.includes(section);
      return {
        ...prev,
        sections: exists
          ? prev.sections.filter((s) => s !== section)
          : [...prev.sections, section]
      };
    });
  };

  const selectAllSections = () => {
    setStep2Data((prev) => ({
      ...prev,
      sections: allSections
    }));
  };

  return (
    <div className="sp-layout">
      <Sidebar />

      <div className="sp-main">
        <TopHeader
          title="STEP 2"
          subtitle="Select program, year level, and sections"
        />

        <div className="step2-content">

          {/* BACK BUTTON */}
          <button className="btn-back" onClick={handleBack}>
            <ArrowLeft size={14} />
            Back
          </button>

          <div className="step2-card">
            <h2 className="step2-title">Class Setup</h2>

            {/* PROGRAM + YEAR LEVEL */}
            <div className="step2-row">
              <div className="step2-group">
                <label>Program</label>
                <select
                  name="program"
                  value={step2Data.program}
                  onChange={handleChange}
                >
                  <option value="">Select Program</option>
                  {programOptions.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
              </div>

              <div className="step2-group">
                <label>Year Level</label>
                <select
                  name="yearLevel"
                  value={step2Data.yearLevel}
                  onChange={handleChange}
                >
                  <option value="">Select Year Level</option>
                  {yearLevelOptions.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* SECTIONS */}
            {allSections.length > 0 && (
              <div className="step2-group">
                <div className="step2-sections-header">
                  <label>Sections</label>
                  <button
                    type="button"
                    className="step2-select-all-btn"
                    onClick={selectAllSections}
                  >
                    Select All
                  </button>
                </div>

                <div className="step2-section-list">
                  {allSections.map((section) => (
                    <label key={section} className="step2-section-item">
                      <input
                        type="checkbox"
                        checked={step2Data.sections.includes(section)}
                        onChange={() => toggleSection(section)}
                      />
                      {section}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* NEXT BUTTON */}
            <div className="step2-actions">
              <button
                className="step2-next-btn"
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