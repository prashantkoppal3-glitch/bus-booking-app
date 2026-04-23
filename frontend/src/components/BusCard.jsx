import React from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";

function BusCard({ bus }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transform hover:scale-105 transition duration-300">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4">
        <h3 className="text-2xl font-bold text-white">{bus.name}</h3>
      </div>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <p className="text-gray-600 text-sm font-semibold">FROM</p>
            <p className="text-2xl font-bold text-gray-800">{bus.from}</p>
          </div>
          
          <div className="text-center">
            <p className="text-gray-400">✈️</p>
            <p className="text-sm text-gray-600">Direct</p>
          </div>
          
          <div className="text-center">
            <p className="text-gray-600 text-sm font-semibold">TO</p>
            <p className="text-2xl font-bold text-gray-800">{bus.to}</p>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-600 text-sm">Price per Seat</p>
              <p className="text-3xl font-bold text-green-600">₹{bus.price}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-600 text-sm">Seats Available</p>
              <p className="text-2xl font-bold text-indigo-600">50</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate(`/booking/${bus.id}`)}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 rounded-lg hover:scale-105 transform transition duration-300 shadow-md"
        >
          🎫 Book Now
        </button>
      </div>
    </div>
  );
}

BusCard.propTypes = {
  bus: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    from: PropTypes.string.isRequired,
    to: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
  }).isRequired,
};

export default BusCard;