import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 flex items-center justify-center">

      <div className="bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl p-10 w-full max-w-md text-center border border-white/30">
        
        <h1 className="text-4xl font-extrabold text-gray-800 mb-3">
          🚌 Travel Easy
        </h1>

        <p className="text-gray-600 mb-6">
          Book buses anytime, anywhere ✨
        </p>

        {/* Search Button */}
        <button
          onClick={() => navigate("/search")}
          className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white py-3 rounded-xl font-semibold hover:scale-105 transform transition duration-300 shadow-md mb-5"
        >
          🔍 Search Buses
        </button>

        {/* Divider */}
        <div className="flex items-center my-5">
          <div className="flex-grow h-px bg-gray-300"></div>
          <span className="px-3 text-gray-400 text-sm">OR</span>
          <div className="flex-grow h-px bg-gray-300"></div>
        </div>

        {/* Login & Register */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/login")}
            className="w-1/2 bg-gradient-to-r from-blue-400 to-blue-600 text-white py-2 rounded-xl hover:scale-105 transform transition duration-300 shadow"
          >
            🔑 Login
          </button>

          <button
            onClick={() => navigate("/register")}
            className="w-1/2 bg-gradient-to-r from-green-400 to-emerald-600 text-white py-2 rounded-xl hover:scale-105 transform transition duration-300 shadow"
          >
            📝 Register
          </button>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-500 mt-6">
          Safe • Fast • Reliable 🚍
        </p>

      </div>
    </div>
  );
}

export default Home;
