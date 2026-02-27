import { useEffect, useState, useMemo } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload } from "lucide-react";
import { FaPlus } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import TopHeader from "../components/Topheader";

import "../styles/manageroom.css";

export default function ManageRoom() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("building");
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

        fetchRooms();
      } catch (error) {
        console.error("Auth Error:", error);
        await signOut(auth);
        navigate("/Acadex/AdminAssistant");
      }
    });

    return () => unsub();
  }, [navigate]);

  // ================= FETCH ROOMS =================
  const fetchRooms = async () => {
    try {
      const snapshot = await getDocs(collection(db, "rooms"));

      const roomList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setRooms(roomList);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    } finally {
      setLoading(false);
    }
  };

  // ================= FILTER + SORT =================
  const filteredRooms = useMemo(() => {
    let filtered = rooms.filter((room) => {
      const search = searchTerm.toLowerCase();
      return (
        room.building?.toLowerCase().includes(search) ||
        room.roomNumber?.toLowerCase().includes(search) ||
        room.laboratory?.toLowerCase().includes(search)
      );
    });

    filtered.sort((a, b) => {
      if (sortBy === "building") return a.building.localeCompare(b.building);
      if (sortBy === "roomNumber") return a.roomNumber.localeCompare(b.roomNumber);
      return 0;
    });

    return filtered;
  }, [rooms, searchTerm, sortBy]);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <TopHeader
          title="MANAGE ROOM"
          subtitle="Manage existing rooms"
        />

        <div className="room-main">

          {/* BUTTON ROW */}
          <div className="room-button-row">
            <button
              className="btn-back"
              onClick={() => navigate("/Acadex/AdminAssistant/Courses")}
            >
              <ArrowLeft size={14} />
              Back
            </button>

            <button
              className="room-btn room-primary"
              onClick={() =>
                navigate("/Acadex/AdminAssistant/ManageRoom/Add")
              }
            >
              <FaPlus size={12} />
              Add Room
            </button>

            <button
              className="room-btn room-primary"
              onClick={() =>
                navigate(
                  "/Acadex/AdminAssistant/ManageRoom/UploadRoom"
                )
              }
            >
              <Upload size={14} />
              Upload File
            </button>
          </div>

          {/* SEARCH + SORT ROW */}
          <div className="room-filter-row">
            <input
              type="text"
              placeholder="Search room..."
              className="room-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              className="room-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="building">Sort by Building</option>
              <option value="roomNumber">Sort by Room Number</option>
            </select>
          </div>

          {/* TABLE */}
          <div className="room-table-card">
            {loading ? (
              <p className="room-empty-text">Loading rooms...</p>
            ) : filteredRooms.length === 0 ? (
              <p className="room-empty-text">No rooms found.</p>
            ) : (
              <table className="room-table">
                <thead>
                  <tr>
                    <th>BLDG</th>
                    <th>ROOM NUMBER</th>
                    <th>LABORATORY</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRooms.map((room) => (
                    <tr key={room.id}>
                      <td>{room.building}</td>
                      <td>{room.roomNumber}</td>
                      <td>{room.laboratory || "-"}</td>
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