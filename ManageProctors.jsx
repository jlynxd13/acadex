import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrashAlt, FaSortAlphaDown, FaSortAlphaUp } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/dashboard.css";
import "../styles/proctor.css";

export default function ManageProctors() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [selected, setSelected] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [sortAsc, setSortAsc] = useState(true);

  const navigate = useNavigate();

  // ================= AUTH CHECK =================
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      if (!u) navigate("/Acadex/AdminAssistant");
      else {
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
      }
    });

    return () => unsub();
  }, [navigate]);

  // ================= FETCH FACULTIES =================
  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "Faculty"));
        const querySnapshot = await getDocs(q);

        const facultyList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          archived: doc.data().archived || false,
          ...doc.data(),
        }));

        setFaculties(facultyList);
      } catch (error) {
        console.error("Error fetching faculties:", error);
      }
    };

    fetchFaculties();
  }, []);

  // ================= FILTER + SORT FACULTIES =================
  const filteredFaculties = faculties
    .filter((f) => {
      if (f.archived) return false;
      const name = (f.fullName || "").toLowerCase();
      const email = (f.email || "").toLowerCase();
      const type = (f.employmentType || "").toLowerCase().trim();

      const search = searchQuery.toLowerCase().trim();
      const filter = filterType.toLowerCase().trim();

      const matchesSearch = name.includes(search) || email.includes(search);
      const matchesType = filterType === "All" || type === filter;

      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (!a.fullName) return 1;
      if (!b.fullName) return -1;
      return sortAsc
        ? a.fullName.localeCompare(b.fullName)
        : b.fullName.localeCompare(a.fullName);
    });

  // ================= CHECKBOX =================
  const handleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === filteredFaculties.length) setSelected([]);
    else setSelected(filteredFaculties.map((f) => f.id));
  };

  // ================= ACTIONS =================
  const handleEdit = (faculty) => {
    navigate(`/Acadex/AdminAssistant/EditFaculty/${faculty.id}`);
  };

  const handleArchive = async (faculty) => {
    if (!window.confirm(`Archive ${faculty.fullName}?`)) return;
    try {
      await updateDoc(doc(db, "users", faculty.id), { archived: true });
      alert(`${faculty.fullName} archived successfully.`);
    } catch {
      alert("Failed to archive faculty.");
    }
  };

  const toggleSort = () => setSortAsc(!sortAsc);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <TopHeader title="FACULTY MANAGEMENT" subtitle="Search and Filter" />

        <div className="main-content">
          {/* SEARCH + FILTER + SORT */}
          <div className="search-filter-row">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-dropdown"
            >
              <option value="All">Faculty type</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
            </select>

            <button
              onClick={toggleSort}
              className="action-btn edit-btn"
              style={{ height: "32px" }}
            >
              {sortAsc ? (
                <>
                  <FaSortAlphaDown size={12} /> A-Z
                </>
              ) : (
                <>
                  <FaSortAlphaUp size={12} /> Z-A
                </>
              )}
            </button>
          </div>

          {/* TABLE */}
          <div className="table-container">
            <table className="proctor-table">
              <colgroup>
                <col style={{ width: "50px" }} />
                <col style={{ width: "200px" }} />
                <col style={{ width: "250px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "150px" }} />
              </colgroup>

              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={
                        filteredFaculties.length > 0 &&
                        selected.length === filteredFaculties.length
                      }
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Faculty Name</th>
                  <th>Email</th>
                  <th>Faculty Type</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredFaculties.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-results">
                      No faculties found.
                    </td>
                  </tr>
                ) : (
                  filteredFaculties.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(f.id)}
                          onChange={() => handleSelect(f.id)}
                        />
                      </td>
                      <td>{f.fullName}</td>
                      <td>{f.email}</td>
                      <td>{f.employmentType || "-"}</td>
                      <td className="action-cell">
                        <button
                          className="action-btn edit-btn"
                          onClick={() => handleEdit(f)}
                        >
                          <FaEdit size={12} /> Edit
                        </button>
                        <button
                          className="action-btn archive-btn"
                          onClick={() => handleArchive(f)}
                        >
                          <FaTrashAlt size={12} /> Archive
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}