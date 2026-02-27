import React, { useState, useEffect } from "react";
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
  getDoc,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { signOut } from "firebase/auth";

// ===================== REUSE CSS =====================
import "../styles/dashboard.css";
import "../styles/uploadsubjects.css"; // Reusing UploadSubjects CSS

export default function UploadRooms() {
  const navigate = useNavigate();
  const [previewData, setPreviewData] = useState([]);
  const [loading, setLoading] = useState(false);

  // ================= AUTH CHECK =================
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      if (!u) {
        navigate("/Acadex/AdminAssistant");
        return;
      }

      const snap = await getDoc(doc(db, "users", u.uid));
      if (!snap.exists() || snap.data().role !== "Admin Assistant") {
        await signOut(auth);
        navigate("/Acadex/AdminAssistant");
      }
    });

    return () => unsub();
  }, [navigate]);

  // ================= CLEAN HEADERS =================
  const normalizeHeaders = (row) => {
    const newRow = {};
    Object.keys(row).forEach((key) => {
      const cleanedKey = key.trim().toUpperCase();
      newRow[cleanedKey] = row[key];
    });
    return newRow;
  };

  // ================= PROCESS ROWS =================
  const processRows = (rows) => {
    const formatted = rows.map((originalRow) => {
      const row = normalizeHeaders(originalRow);

      const building = row["BLDG"]
        ? row["BLDG"].toString().trim().toUpperCase()
        : "";

      const rawRoom = row["ROOM NUMBER"]
        ? row["ROOM NUMBER"].toString().trim().toUpperCase()
        : "";

      const roomNumber = rawRoom.replace(/[^A-Z0-9]/g, "");

      const laboratory = row["LABORATORY"]
        ? row["LABORATORY"].toString().trim().toUpperCase()
        : "";

      return { building, roomNumber, laboratory };
    });

    setPreviewData(formatted);
  };

  // ================= FILE PARSER =================
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileType = file.name.split(".").pop().toLowerCase();

    if (fileType === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => processRows(results.data),
      });
    } else if (fileType === "xlsx") {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const parsed = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      processRows(parsed);
    } else {
      alert("Unsupported file type. Use CSV or XLSX.");
    }
  };

  // ================= SAVE ALL =================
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

      const snapshot = await getDocs(collection(db, "rooms"));
      const existingKeys = new Set();
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        existingKeys.add(`${d.building}-${d.roomNumber}`);
      });

      for (let row of previewData) {
        const { building, roomNumber, laboratory } = row;
        if (!building || !roomNumber) {
          skippedCount++;
          continue;
        }

        const key = `${building}-${roomNumber}`;
        if (existingKeys.has(key)) {
          skippedCount++;
          continue;
        }

        const newDocRef = doc(collection(db, "rooms"));
        batch.set(newDocRef, {
          building,
          roomNumber,
          laboratory: laboratory || null,
          createdBy: auth.currentUser?.uid || null,
          createdAt: serverTimestamp(),
        });

        existingKeys.add(key);
        successCount++;
      }

      await batch.commit();
      alert(`Upload Complete!\n\nSaved: ${successCount}\nSkipped: ${skippedCount}`);
      setPreviewData([]);
      navigate("/Acadex/AdminAssistant/ManageRoom");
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
        <TopHeader title="UPLOAD ROOMS" subtitle="Upload CSV or Excel" />

        {/* REUSE UploadSubjects CSS CLASSES */}
        <div className="addsubjects-content">
          {/* BUTTON ROW */}
          <div className="uploadsubjects-button-row">
            <button className="btn-back" onClick={() => navigate(-1)}>
              <ArrowLeft size={14} /> Back
            </button>

            <button
              className="uploadsubjects-choose-file-btn"
              onClick={() => document.getElementById("file-upload").click()}
            >
              <Upload size={14} /> Choose File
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
            <small>Upload your rooms file (CSV or Excel) to preview before saving.</small>
          </p>

          {previewData.length > 0 && (
            <div className="preview-card">
              <h3>Preview</h3>
              <div className="preview-table">
                <table>
                  <thead>
                    <tr>
                      <th>Building</th>
                      <th>Room Number</th>
                      <th>Laboratory</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, index) => (
                      <tr key={index}>
                        <td>{row.building}</td>
                        <td>{row.roomNumber}</td>
                        <td>{row.laboratory || "-"}</td>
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