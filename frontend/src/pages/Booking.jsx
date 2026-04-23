import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function Booking() {
  const { busId } = useParams();
  const navigate = useNavigate();
  const [bus, setBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusDetails();
    fetchBookedSeats();
  }, [busId]);

  const fetchBusDetails = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/buses/${busId}`);
      const data = await res.json();
      setBus(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching bus:", err);
      setLoading(false);
    }
  };

  const fetchBookedSeats = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/book/bus/${busId}`);
      const data = await res.json();
      setBookedSeats(data.bookedSeats || []);
    } catch (err) {
      console.error("Error fetching booked seats:", err);
    }
  };

  const toggleSeat = (seatNumber) => {
    if (bookedSeats.includes(seatNumber)) {
      alert("This seat is already booked!");
      return;
    }
    
    setSelectedSeats((prev) =>
      prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber]
    );
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/book", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          busId: parseInt(busId),
          seats: selectedSeats,
        }),
      });

      const data = await res.json();
      
      if (res.ok) {
        alert("✅ Booking Successful!");
        navigate("/my-tickets");
      } else {
        alert(data.message || "Booking failed");
      }
    } catch (err) {
      console.error("Booking error:", err);
      alert("Error making booking");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading bus details...</p>
        </div>
      </div>
    );
  }

  if (!bus) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <p className="text-2xl text-gray-600">Bus not found</p>
      </div>
    );
  }

  const totalSeats = 50;
  const seatsPerRow = 10;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Bus Details */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">{bus.name}</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-indigo-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">From</p>
              <p className="text-xl font-bold text-indigo-600">{bus.from}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">To</p>
              <p className="text-xl font-bold text-purple-600">{bus.to}</p>
            </div>
            <div className="bg-pink-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Price per Seat</p>
              <p className="text-xl font-bold text-pink-600">₹{bus.price}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Total Cost</p>
              <p className="text-xl font-bold text-green-600">₹{selectedSeats.length * bus.price}</p>
            </div>
          </div>
        </div>

        {/* Seat Selection */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Select Your Seats</h2>
          
          {/* Legend */}
          <div className="flex gap-8 mb-8 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-green-400 rounded border-2 border-green-600"></div>
              <span className="text-gray-700">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-400 rounded border-2 border-blue-600"></div>
              <span className="text-gray-700">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-400 rounded border-2 border-gray-600"></div>
              <span className="text-gray-700">Booked</span>
            </div>
          </div>

          {/* Seats Grid */}
          <div className="bg-gray-50 p-6 rounded-xl mb-8 overflow-x-auto">
            <div className="inline-block">
              {Array.from({ length: Math.ceil(totalSeats / seatsPerRow) }).map(
                (_, rowIndex) => (
                  <div key={rowIndex} className="flex gap-3 mb-3">
                    {Array.from({ length: seatsPerRow }).map((_, seatIndex) => {
                      const seatNumber = rowIndex * seatsPerRow + seatIndex + 1;
                      if (seatNumber > totalSeats) return null;

                      const isBooked = bookedSeats.includes(seatNumber);
                      const isSelected = selectedSeats.includes(seatNumber);

                      return (
                        <button
                          key={seatNumber}
                          onClick={() => toggleSeat(seatNumber)}
                          disabled={isBooked}
                          className={`
                            w-12 h-12 rounded font-bold text-sm transition duration-200
                            ${isBooked
                              ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                              : isSelected
                              ? "bg-blue-500 text-white border-2 border-blue-600 transform scale-105"
                              : "bg-green-400 text-green-700 border-2 border-green-600 hover:scale-105"
                            }
                          `}
                        >
                          {seatNumber}
                        </button>
                      );
                    })}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Selected Seats Display */}
          <div className="mb-8">
            <p className="text-lg font-semibold text-gray-800 mb-2">
              Selected Seats: {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
            </p>
          </div>

          {/* Booking Button */}
          <div className="flex gap-4">
            <button
              onClick={handleBooking}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-4 rounded-xl hover:scale-105 transform transition duration-300 shadow-lg text-lg"
            >
              ✅ Confirm Booking ({selectedSeats.length} Seats × ₹{bus.price})
            </button>
            <button
              onClick={() => navigate("/search")}
              className="flex-1 bg-gradient-to-r from-gray-400 to-gray-600 text-white font-bold py-4 rounded-xl hover:scale-105 transform transition duration-300 shadow-lg text-lg"
            >
              ❌ Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Booking;