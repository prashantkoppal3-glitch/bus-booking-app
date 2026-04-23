import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Admin() {
  const [activeTab, setActiveTab] = useState("buses");
  const [buses, setBuses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    from: "",
    to: "",
    price: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    
    if (activeTab === "buses") {
      fetchBuses();
    } else {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/buses");
      const data = await res.json();
      setBuses(data);
    } catch (err) {
      console.error("Error fetching buses:", err);
      alert("Failed to load buses");
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/book", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBus = async () => {
    if (!formData.name || !formData.from || !formData.to || !formData.price) {
      alert("⚠️ Please fill all fields!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const method = editingId ? "PUT" : "POST";
      const url = editingId 
        ? `http://localhost:5000/api/buses/${editingId}` 
        : "http://localhost:5000/api/buses";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert(editingId ? "✅ Bus updated!" : "✅ Bus added!");
        setFormData({ name: "", from: "", to: "", price: "" });
        setEditingId(null);
        fetchBuses();
      } else {
        alert("❌ Failed to save bus");
      }
    } catch (err) {
      console.error("Error:", err);
      alert("Error saving bus");
    }
  };

  const handleDeleteBus = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bus?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/buses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        alert("✅ Bus deleted!");
        fetchBuses();
      } else {
        alert("❌ Failed to delete bus");
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const handleEditBus = (bus) => {
    setFormData(bus);
    setEditingId(bus.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-extrabold text-gray-800 mb-2 flex items-center gap-3">
            ⚙️ Admin Dashboard
          </h1>
          <p className="text-xl text-gray-600">Manage buses and bookings</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("buses")}
            className={`px-6 py-3 rounded-lg font-bold transition ${
              activeTab === "buses"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            🚌 Manage Buses
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-6 py-3 rounded-lg font-bold transition ${
              activeTab === "bookings"
                ? "bg-purple-600 text-white shadow-lg"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            📋 All Bookings
          </button>
        </div>

        {/* BUSES TAB */}
        {activeTab === "buses" && (
          <div>
            {/* Add/Edit Form */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-2xl shadow-lg mb-8">
              <h2 className="text-2xl font-bold mb-6">
                {editingId ? "✏️ Edit Bus" : "➕ Add New Bus"}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <input
                  placeholder="Bus Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="px-4 py-3 rounded-lg text-gray-800 font-semibold focus:outline-none"
                />
                <input
                  placeholder="From"
                  value={formData.from}
                  onChange={(e) => setFormData({...formData, from: e.target.value})}
                  className="px-4 py-3 rounded-lg text-gray-800 font-semibold focus:outline-none"
                />
                <input
                  placeholder="To"
                  value={formData.to}
                  onChange={(e) => setFormData({...formData, to: e.target.value})}
                  className="px-4 py-3 rounded-lg text-gray-800 font-semibold focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  className="px-4 py-3 rounded-lg text-gray-800 font-semibold focus:outline-none"
                />
                <button
                  onClick={handleAddBus}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
                >
                  {editingId ? "Update" : "Add"}
                </button>
              </div>
              
              {editingId && (
                <button
                  onClick={() => {
                    setEditingId(null);
                    setFormData({ name: "", from: "", to: "", price: "" });
                  }}
                  className="mt-4 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg"
                >
                  ✕ Cancel
                </button>
              )}
            </div>

            {/* Buses List */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {loading ? (
                <div className="p-8 text-center text-gray-600">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-4">Loading buses...</p>
                </div>
              ) : buses.length === 0 ? (
                <div className="p-8 text-center text-gray-600">
                  <p className="text-xl">No buses added yet 🚌</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-indigo-100 to-purple-100">
                      <tr>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Bus Name</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">From</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">To</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-700">Price</th>
                        <th className="px-6 py-4 text-center font-bold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {buses.map((bus, index) => (
                        <tr
                          key={bus.id}
                          className={`border-b ${
                            index % 2 === 0 ? "bg-gray-50" : "bg-white"
                          } hover:bg-indigo-50 transition`}
                        >
                          <td className="px-6 py-4 font-semibold text-gray-800">{bus.name}</td>
                          <td className="px-6 py-4 text-gray-700">{bus.from}</td>
                          <td className="px-6 py-4 text-gray-700">{bus.to}</td>
                          <td className="px-6 py-4 font-bold text-indigo-600">₹{bus.price}</td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleEditBus(bus)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg mr-2 transition"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => handleDeleteBus(bus.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === "bookings" && (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            {loading ? (
              <div className="text-center text-gray-600">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                <p className="mt-4">Loading bookings...</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center text-gray-600 py-8">
                <p className="text-xl">No bookings yet 📋</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-purple-100 to-pink-100">
                    <tr>
                      <th className="px-6 py-4 text-left font-bold text-gray-700">Booking ID</th>
                      <th className="px-6 py-4 text-left font-bold text-gray-700">User</th>
                      <th className="px-6 py-4 text-left font-bold text-gray-700">Bus</th>
                      <th className="px-6 py-4 text-left font-bold text-gray-700">Route</th>
                      <th className="px-6 py-4 text-left font-bold text-gray-700">Seats</th>
                      <th className="px-6 py-4 text-left font-bold text-gray-700">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking, index) => (
                      <tr
                        key={booking.id}
                        className={`border-b ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-purple-50 transition`}
                      >
                        <td className="px-6 py-4 font-bold text-gray-700">#{booking.id}</td>
                        <td className="px-6 py-4 text-gray-700">{booking.User?.email || "N/A"}</td>
                        <td className="px-6 py-4 font-semibold text-gray-800">{booking.Bus?.name || "N/A"}</td>
                        <td className="px-6 py-4 text-gray-700">
                          {booking.Bus?.from} → {booking.Bus?.to}
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          {booking.seats ? booking.seats.join(", ") : "N/A"}
                        </td>
                        <td className="px-6 py-4 font-bold text-green-600">
                          ₹{booking.seats && booking.Bus ? booking.seats.length * booking.Bus.price : 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;