import React, { useState } from "react";

function SeatLayout() {
  const [selected, setSelected] = useState([]);

  const seats = Array.from({ length: 20 }, (_, i) => i + 1);

  const toggleSeat = (seat) => {
    setSelected((prev) =>
      prev.includes(seat)
        ? prev.filter((s) => s !== seat)
        : [...prev, seat]
    );
  };

  return (
    <div>
      <h3>Select Seats</h3>
      <div style={{ display: "flex", flexWrap: "wrap", width: "200px" }}>
        {seats.map((seat) => (
          <button
            key={seat}
            onClick={() => toggleSeat(seat)}
            style={{
              width: "40px",
              height: "40px",
              margin: "5px",
              textAlign: "center",
              lineHeight: "40px",
              background: selected.includes(seat) ? "green" : "gray",
              color: "#fff",
              cursor: "pointer",
              border: "none",
              borderRadius: "4px",
            }}
          >
            {seat}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SeatLayout;