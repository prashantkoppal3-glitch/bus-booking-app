import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function MyTickets() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const fetchMyBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        navigate("/login");
        return;
      }

      const res = await fetch("http://localhost:5000/api/book/user/bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch bookings");
      }

      const data = await res.json();
      setBookings(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/book/${bookingId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        alert("✅ Booking cancelled successfully!");
        fetchMyBookings();
      } else {
        alert("Failed to cancel booking");
      }
    } catch (err) {
      console.error("Error cancelling booking:", err);
      alert("Error cancelling booking");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading your tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-4xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-gray-800 mb-2">
            🎫 My Tickets
          </h1>
          <p className="text-xl text-gray-600">View and manage your bookings</p>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <p className="text-2xl text-gray-500 font-semibold mb-4">
              No bookings yet 😢
            </p>
            <p className="text-gray-600 mb-6">
              Start your journey by booking a bus!
            </p>
            <button
              onClick={() => navigate("/search")}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 px-8 rounded-lg hover:scale-105 transform transition duration-300 shadow-lg"
            >
              🔍 Search Buses
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      {booking.Bus?.name}
                    </h2>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-gray-600 text-sm">FROM</p>
                        <p className="text-xl font-bold text-indigo-600">
                          {booking.Bus?.from}
                        </p>
                      </div>
                      <span className="text-gray-400">→</span>
                      <div className="text-center">
                        <p className="text-gray-600 text-sm">TO</p>
                        <p className="text-xl font-bold text-purple-600">
                          {booking.Bus?.to}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-600 text-sm">Booking ID</p>
                    <p className="text-lg font-bold text-gray-800">#{booking.id}</p>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <p className="text-gray-600 text-sm">Seats</p>
                      <p className="text-xl font-bold text-indigo-600">
                        {booking.seats ? booking.seats.join(", ") : "N/A"}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-gray-600 text-sm">Price per Seat</p>
                      <p className="text-xl font-bold text-purple-600">
                        ₹{booking.Bus?.price}
                      </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-gray-600 text-sm">Total Amount</p>
                      <p className="text-xl font-bold text-green-600">
                        ₹{booking.seats ? booking.seats.length * booking.Bus?.price : 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-2 rounded-lg hover:scale-105 transform transition duration-300"
                    disabled
                  >
                    ✅ Confirmed
                  </button>
                  <button
                    onClick={() => handleCancelBooking(booking.id)}
                    className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold py-2 rounded-lg hover:scale-105 transform transition duration-300"
                  >
                    ❌ Cancel Booking
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyTickets;
