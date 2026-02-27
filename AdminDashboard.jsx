import { useEffect, useState } from "react";
import {
  FaBook,
  FaChalkboardTeacher,
  FaDoorOpen,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock
} from "react-icons/fa";

import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";
import "../styles/dashboard.css";

export default function AdminDashboard() {
  const [totalCourses, setTotalCourses] = useState(null);
  const [totalFaculty, setTotalFaculty] = useState(null);

  useEffect(() => {
    // ===== Courses count =====
    const coursesCollection = collection(db, "courses");
    const unsubscribeCourses = onSnapshot(
      coursesCollection,
      (snapshot) => setTotalCourses(snapshot.size),
      (error) => console.error("Error fetching courses:", error)
    );

    // ===== Faculty count =====
    const usersCollection = collection(db, "users");
    const facultyQuery = query(usersCollection, where("role", "==", "Faculty"));

    const unsubscribeFaculty = onSnapshot(
      facultyQuery,
      (snapshot) => setTotalFaculty(snapshot.size),
      (error) => console.error("Error fetching faculty:", error)
    );

    // Cleanup listeners
    return () => {
      unsubscribeCourses();
      unsubscribeFaculty();
    };
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <TopHeader
          title="DASHBOARD"
          subtitle="Admin Assistant Overview"
        />

        <div className="main-content">
          <div className="cards-grid">

            {/* ===== TOP 3 COLORED CARDS ===== */}
            <div className="stat-card top-card blue-bg">
              <FaBook className="icon" />
              <span className="label">Total Courses</span>
              <h2 className={`value ${totalCourses !== null ? "visible" : ""}`}>
                {totalCourses ?? ""}
              </h2>
            </div>

            <div className="stat-card top-card green-bg">
              <FaChalkboardTeacher className="icon" />
              <span className="label">Total Faculty</span>
              <h2 className={`value ${totalFaculty !== null ? "visible" : ""}`}>
                {totalFaculty ?? ""}
              </h2>
            </div>

            <div className="stat-card top-card purple-bg">
              <FaDoorOpen className="icon" />
              <span className="label">Total Rooms</span>
              <h2 className="value">10</h2>
            </div>

            {/* ===== BOTTOM SMALL CARDS ===== */}
            <div className="stat-card small-card">
              <FaCalendarAlt className="icon navy" />
              <span className="label">Scheduled Exams</span>
              <h2 className="value">12</h2>
            </div>

            <div className="stat-card small-card">
              <FaCheckCircle className="icon teal" />
              <span className="label">Distributed</span>
              <h2 className="value">8</h2>
            </div>

            <div className="stat-card small-card">
              <FaClock className="icon red" />
              <span className="label">Pending</span>
              <h2 className="value">4</h2>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}