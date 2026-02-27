import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload } from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/addsubjects.css";
import "../styles/buttons.css";

export default function AddSubjects() {
  const [user, setUser] = useState(null);
  const [program, setProgram] = useState("BSIT"); // ✅ Program field
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [yearLevel, setYearLevel] = useState("1st Year");
  const [semester, setSemester] = useState("1st Semester");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ================= AUTH CHECK =================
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
          return;
        }

        setUser({
          uid: u.uid,
          fullName: snap.data().fullName,
        });
      } catch (error) {
        console.error("Auth Error:", error);
        await signOut(auth);
        navigate("/Acadex/AdminAssistant");
      }
    });

    return () => unsub();
  }, [navigate]);

  // ================= SAVE COURSE =================
  const handleSave = async () => {
    const trimmedCode = subjectCode.trim().toUpperCase();
    const trimmedName = subjectName.trim();

    if (!trimmedCode || !trimmedName) {
      alert("Please fill in all required fields.");
      return;
    }

    if (!user) {
      alert("User not authenticated.");
      return;
    }

    try {
      setLoading(true);

      // 🔎 Check duplicate subjectCode
      const q = query(
        collection(db, "courses"),
        where("subjectCode", "==", trimmedCode)
      );

      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        alert("Subject code already exists.");
        setLoading(false);
        return;
      }

      // ✅ Save to Firestore including program
      await addDoc(collection(db, "courses"), {
        program,               // ✅ added program
        subjectCode: trimmedCode,
        subjectName: trimmedName,
        yearLevel,
        semester,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });

      alert("Course added successfully!");

      // Reset form
      setProgram("BSIT");
      setSubjectCode("");
      setSubjectName("");
      setYearLevel("1st Year");
      setSemester("1st Semester");

      navigate("/Acadex/AdminAssistant/Courses");

    } catch (error) {
      console.error("Error adding course:", error);
      alert("Failed to add course.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <TopHeader
          title="ADD COURSE"
          subtitle="Create a new course"
        />

        <div className="addsubjects-content">

          {/* BUTTON ROW */}
          <div className="button-row">
            <button
              className="btn-back"
              onClick={() =>
                navigate("/Acadex/AdminAssistant/Courses")
              }
            >
              <ArrowLeft size={14} />
              Back
            </button>

            <button
              className="minimal-btn primary-btn"
              onClick={() =>
                navigate("/Acadex/AdminAssistant/UploadSubjects")
              }
            >
              <Upload size={14} />
              Upload File
            </button>
          </div>

          {/* FORM CARD */}
          <div className="subject-card">
            <h3>Add New Course</h3>

            <div className="form-row">
              <label>Program</label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
              >
                <option>BSIT</option>
                <option>BSCS</option>
              </select>
            </div>

            <div className="form-row">
              <label>Subject Code</label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="Enter subject code"
              />
            </div>

            <div className="form-row">
              <label>Subject Name</label>
              <input
                type="text"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="Enter subject name"
              />
            </div>

            <div className="form-row">
              <label>Year Level</label>
              <select
                value={yearLevel}
                onChange={(e) => setYearLevel(e.target.value)}
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
              </select>
            </div>

            <div className="form-row">
              <label>Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option>1st Semester</option>
                <option>2nd Semester</option>
              </select>
            </div>

            <button
              className="minimal-btn primary-btn save-btn"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}