import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload } from "lucide-react";
import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";
import Papa from "papaparse";
import * as XLSX from "xlsx";

import {
  collection,
  serverTimestamp,
  getDocs,
  writeBatch,
  doc,
} from "firebase/firestore";
import { db, auth } from "../firebase";

import "../styles/dashboard.css";
import "../styles/uploadsubjects.css";


export default function UploadSubjects() {
  const navigate = useNavigate();
  const [previewData, setPreviewData] = useState([]);
  const [loading, setLoading] = useState(false);

  // ================= FILE PARSER =================
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileType = file.name.split(".").pop().toLowerCase();

    const mapRow = (row) => ({
      program: row["program"] || row["Program"] || row["PROGRAM"] || "",
      subjectCode: (
        row["subjectCode"] || row["Subject Code"] || row["SUBJECT CODE"] || ""
      )
        .toString()
        .trim()
        .toUpperCase(),
      subjectName: row["subjectName"] || row["Subject Name"] || row["SUBJECT NAME"] || "",
      yearLevel: row["yearLevel"] || row["Year Level"] || row["YEAR LEVEL"] || "1st Year",
      semester: row["semester"] || row["Semester"] || row["SEMESTER"] || "1st Semester",
    });

    if (fileType === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const mappedData = results.data.map(mapRow);
          setPreviewData(mappedData);
        },
      });
    } else if (fileType === "xlsx") {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const parsed = XLSX.utils.sheet_to_json(sheet);
      const mappedData = parsed.map(mapRow);
      setPreviewData(mappedData);
    } else {
      alert("Unsupported file type.");
    }
  };

  // ================= SAVE ALL (BATCH + COUNTS) =================
  const handleSaveAll = async () => {
    if (!previewData.length) {
      alert("No data to save.");
      return;
    }

    try {
      setLoading(true);

      const batch = writeBatch(db);
      let successCount = 0;
      let skippedCount = 0;

      const snapshot = await getDocs(collection(db, "courses"));
      const existingCodes = new Set();
      snapshot.forEach((doc) => existingCodes.add(doc.data().subjectCode));

      for (let row of previewData) {
        const program = row.program?.trim() || "";
        const subjectCode = row.subjectCode?.trim().toUpperCase();
        const subjectName = row.subjectName?.trim();
        const yearLevel = row.yearLevel || "1st Year";
        const semester = row.semester || "1st Semester";

        if (!subjectCode || !subjectName || existingCodes.has(subjectCode)) {
          skippedCount++;
          continue;
        }

        const newDocRef = doc(collection(db, "courses"));
        batch.set(newDocRef, {
          program,
          subjectCode,
          subjectName,
          yearLevel,
          semester,
          createdBy: auth.currentUser?.uid || null,
          createdAt: serverTimestamp(),
        });

        existingCodes.add(subjectCode);
        successCount++;
      }

      await batch.commit();

      alert(`Upload Complete!\n\nSaved: ${successCount}\nSkipped: ${skippedCount}`);

      setPreviewData([]);
      navigate("/Acadex/AdminAssistant/Courses");
    } catch (error) {
      console.error("Upload Error:", error);
      alert("Upload failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <TopHeader title="UPLOAD SUBJECTS" subtitle="Upload CSV or Excel" />

        <div className="addsubjects-content">
          {/* BUTTON ROW */}
          <div className="uploadsubjects-button-row">
            <button
              className="btn-back"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={14} />
              Back
            </button>

            <button
              className="uploadsubjects-choose-file-btn"
              onClick={() => document.getElementById("file-upload").click()}
            >
              <Upload size={14} />
              Choose File
            </button>

            <input
              id="file-upload"
              type="file"
              accept=".csv,.xlsx"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </div>

          <p className="text-content">
            <small>Upload your subjects file (CSV or Excel) to preview before saving.</small>
          </p>

          {previewData.length > 0 && (
            <div className="preview-card">
              <h3>Preview</h3>

              <div className="preview-table">
                <table>
                  <thead>
                    <tr>
                      <th>Program</th>
                      <th>Subject Code</th>
                      <th>Subject Name</th>
                      <th>Year Level</th>
                      <th>Semester</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, index) => (
                      <tr key={index}>
                        <td>{row.program}</td>
                        <td>{row.subjectCode}</td>
                        <td>{row.subjectName}</td>
                        <td>{row.yearLevel}</td>
                        <td>{row.semester}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                className="minimal-btn primary-btn save-btn"
                onClick={handleSaveAll}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save All"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}