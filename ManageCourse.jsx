import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaDoorOpen, FaEdit, FaTrashAlt } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/dashboard.css";
import "../styles/managecourse.css";

export default function ManageCourse() {
  const [searchTerm, setSearchTerm] = useState("");
  const [courses, setCourses] = useState([]);
  const [programFilter, setProgramFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");

  const navigate = useNavigate();

  // ================= AUTH CHECK =================
  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((u) => {
      if (!u) {
        navigate("/Acadex/AdminAssistant");
        return;
      }
      // we don't use the user variable, so no lint warning
    });

    return () => unsubAuth();
  }, [navigate]);

  // ================= FETCH COURSES =================
  useEffect(() => {
    const q = query(collection(db, "courses"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const courseData = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          archived: data.archived || false,
          ...data,
        };
      });
      setCourses(courseData);
    });

    return () => unsubscribe();
  }, []);

  // ================= FILTER COURSES =================
  const filteredCourses = courses.filter((course) => {
    if (course.archived) return false;

    const code = (course.subjectCode || "").toLowerCase();
    const name = (course.subjectName || "").toLowerCase();
    const program = (course.program || "").toLowerCase();
    const year = (course.yearLevel || "").toLowerCase();
    const semester = (course.semester || "").toLowerCase();

    const searchMatch =
      code.includes(searchTerm.toLowerCase()) ||
      name.includes(searchTerm.toLowerCase());

    const programMatch =
      programFilter === "" || program === programFilter.toLowerCase();

    const yearMatch = yearFilter === "" || year === yearFilter.toLowerCase();
    const semesterMatch =
      semesterFilter === "" || semester === semesterFilter.toLowerCase();

    return searchMatch && programMatch && yearMatch && semesterMatch;
  });

  // ================= ACTIONS =================
  const handleEdit = (course) => {
    navigate(`/Acadex/AdminAssistant/EditSubject/${course.id}`);
  };

  const handleArchive = async (course) => {
    if (
      window.confirm(`Are you sure you want to archive ${course.subjectCode}?`)
    ) {
      try {
        await updateDoc(doc(db, "courses", course.id), {
          archived: true,
        });
        alert(`${course.subjectCode} archived successfully.`);
      } catch (err) {
        console.error(err);
        alert("Failed to archive course.");
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <TopHeader
          title="COURSE MANAGEMENT"
          subtitle="Create and Manage Courses"
        />

        <div className="minimal-main">
          <div className="button-row">
            <button
              className="minimal-btn primary-btn"
              onClick={() =>
                navigate("/Acadex/AdminAssistant/AddSubjects")
              }
            >
              <FaPlus className="btn-icon" />
              Add Subject
            </button>

            <button
              className="minimal-btn outline-btn"
              onClick={() =>
                navigate("/Acadex/AdminAssistant/ManageRoom")
              }
            >
              <FaDoorOpen className="btn-icon" />
              Manage Room
            </button>
          </div>

          <div className="filter-row">
            <input
              type="text"
              className="search-input"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              className="filter-select"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              <option value="">All Programs</option>
              <option value="BSIT">BSIT</option>
              <option value="BSCS">BSCS</option>
            </select>

            <select
              className="filter-select"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="">All Year Levels</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>

            <select
              className="filter-select"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
            >
              <option value="">All Semesters</option>
              <option value="1st Semester">1st Semester</option>
              <option value="2nd Semester">2nd Semester</option>
            </select>
          </div>

          <div className="course-table-card">
            {filteredCourses.length === 0 ? (
              <p className="empty-text">No courses found.</p>
            ) : (
              <table className="course-table">
                <thead>
                  <tr>
                    <th>Program</th>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Year Level</th>
                    <th>Semester</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map((course) => (
                    <tr key={course.id}>
                      <td>{course.program || "-"}</td>
                      <td>{course.subjectCode || "-"}</td>
                      <td>{course.subjectName || "-"}</td>
                      <td>{course.yearLevel || "-"}</td>
                      <td>{course.semester || "-"}</td>
                      <td>
                        <button
                          className="action-btn edit-btn"
                          onClick={() => handleEdit(course)}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button
                          className="action-btn archive-btn"
                          onClick={() => handleArchive(course)}
                        >
                          <FaTrashAlt /> Archive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}